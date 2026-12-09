---
type: note
domain: learn
description: 同一任务连续演化五版代码：阻塞、事件驱动、标志位、多文件模块化到观察者模式。
related:
  - /stm32/v0-foundations/04-function-pointer-state-machine
  - /rc-embedded/examples/perfect-serial
---

# 嵌入式软件设计模式

> 来源：北京邮电大学机器人队 2026—2027 学年第一学期招新培训（嵌入式组）· 嵌入式软件部分，共 11 页幻灯片。
> 讲者：李睿彤（未来学院 2024 级）。前置：[嵌入式设备通信](./04-communication.md)。
> 主线：用一个「串口控制 LED」的任务，连续演化四版代码：**阻塞 → 事件驱动 → 中断置标志 → 多文件模块化 → 观察者模式**，演示高内聚低耦合如何一步步做出来。

## 设计模式（Slide 2）

**设计模式（Design Pattern）**：软件开发中针对常见问题的可复用解决方案，由经验丰富的开发者总结形成，旨在提升代码复用率、易维护性及可靠性。

在 AI 辅助编程盛行的今日，设计模式的重要性并未下降。在使用 AI 工具生成代码时指定设计模式，或是让 AI 复用已有的模式，可显著增加生成代码的可靠性与可解释性。

::: warning 概念辨析
**Coding（写代码）≠ Programming（程序设计）**。Vibe Coding 能替你写代码，替不了你做设计。
:::

## 第一版：阻塞式顺序执行（Slide 3）

**阻塞的本质是让逻辑顺序执行。** 串口接收任务：

```c
uint8_t rx_buf[64];
while(1){
    HAL_UARTEx_ReceiveToIdle(&huart1, rx_buf, 64);
    if(rx_buf[0] == '0')LED_Off();
    else if(rx_buf[0] == '1')LED_On();
}
```

- **功能**：收到 `'0'` 灭灯、`'1'` 亮灯；
- **输入**：串口 1 的字节流（以空闲帧分帧）；
- **输出**：LED 状态变化；
- **运行方式**：烧录后用串口终端（115200-8-N-1）发 `0` / `1` 观察——但 `ReceiveToIdle` 阻塞期间主循环什么都做不了。

## 第二版：事件驱动（Slide 4）

"等待未来"的行为不应一直依赖顺序执行，而应靠**事件通知**：

```c
uint8_t rx_buf[64];
HAL_UARTEx_ReceiveToIdle_IT(&huart1, rx_buf, 64);
while(1){
    // 其他任务
}
void HAL_UARTEx_RxEventCallback(UART_HandleTypeDef *huart, uint16_t Size){
    if(rx_buf[0] == '0')LED_Off();
    else if(rx_buf[0] == '1')LED_On();
    HAL_UARTEx_ReceiveToIdle_IT(&huart1, rx_buf, 64);
}
```

- **功能**：与第一版相同，但主循环腾出来了；
- **输入输出**：同上；
- **运行方式**：同上，额外可以观察到主循环里的其他任务不再被串口接收卡住。

## 第三版：中断置标志，主循环处理（Slide 5）

**如无必要，中断服务函数中的操作应尽量少**——中断直接处理改为**标志位通知**：

```c
uint8_t rx_buf[64];
uint8_t rx_flag = 0;
HAL_UARTEx_ReceiveToIdle_IT(&huart1, rx_buf, 64);
while(1){
    if(rx_flag){
        if(rx_buf[0] == '0')LED_Off();
        else if(rx_buf[0] == '1')LED_On();
    }
}
void HAL_UARTEx_RxEventCallback(UART_HandleTypeDef *huart, uint16_t Size){
    rx_flag = 1;
    HAL_UARTEx_ReceiveToIdle_IT(&huart1, rx_buf, 64);
}
```

- **功能**：同上；中断里只置标志，业务逻辑回到主循环；
- **输入输出**：同上；
- **运行方式**：同上。

## 第四版：多文件工程的问题（Slide 6–8）

如果多个串口呢？如果串口消息处理的逻辑很多？如果主程序中有很多其他操作？common.c 显得臃肿，不同模块的代码共存，十分混乱！

于是把串口相关代码拆到 serial.c：

```c
// serial.c
uint8_t rx_buf[64];
uint8_t rx_flag = 0;
void Serial_Init(void){
    HAL_UARTEx_ReceiveToIdle_IT(&huart1, rx_buf, 64);
}
void Serial_Tasks{
    if(rx_flag){
        if(rx_buf[0] == '0')LED_Off();
        else if(rx_buf[0] == '1')LED_On();
    }
}
void HAL_UARTEx_RxEventCallback(UART_HandleTypeDef *huart, uint16_t Size){
    rx_flag = 1;
    HAL_UARTEx_ReceiveToIdle_IT(&huart1, rx_buf, 64);
}
```

**高内聚低耦合是软件设计的核心原则**：

- **高内聚**：模块内部功能紧密相关、只做一件事；
- **低耦合**：模块之间依赖关系松散、变化互不影响。

串口模块只应负责实现稳定可靠的收发；串口收到的消息含义是什么、应该触发什么操作，与"串口收发"本身无关。

将串口消息处理逻辑直接放在 serial.c 的问题：

- 串口模块中混入其他模块的代码（LED），串口模块的**内聚性降低**；
- 考察其他模块的逻辑时，还需要进入 serial.c 查看，**耦合性高**。

违反了高内聚低耦合原则！

## 第五版：先解耦调用，仍残留依赖（Slide 9）

```c
uint8_t rx_buf[64];
uint8_t rx_flag = 0;
uint16_t rx_len = 0;
void Serial_Tasks{
    if(rx_flag){
        LED_SerialRxCallback(rx_buf, rx_size);
        Motor_SerialRxCallback(rx_buf, rx_size);
        Screen_SerialRxCallback(rx_buf, rx_size);
        // ...
    }
}
void HAL_UARTEx_RxEventCallback(UART_HandleTypeDef *huart, uint16_t Size){
    rx_flag = 1;
    rx_len = Size;
    HAL_UARTEx_ReceiveToIdle_IT(&huart1, rx_buf, 64);
}
```

serial.c 仍含其他模块的内容（include、函数调用）！**耦合度能进一步降低吗？**

## 最终版：观察者模式（Slide 10）

**观察者模式（Observer Pattern）**：其他的模块将消息处理逻辑以回调函数的形式交给串口模块；收到消息时，串口模块调用所有的回调函数（即通知了每一个观察者）。

```c
void (*recv_handlers[MAX_RECV_HANDLER_NUM])(uint8_t index, uint8_t* data, uint16_t len);
uint8_t recv_handler_cnt = 0;
void Serial_RegisterRecvCallback(void (*handler)(uint8_t* data, uint16_t len)){
    recv_handlers[recv_handler_cnt++] = handler;
}
void Serial_Tasks(void){
    if(rx_flag)
    for(uint8_t i = 0; i < recv_handler_cnt; i++){
        recv_handlers[i](rx_buf, len);
    }
}
```

- **功能**：串口模块对消息"去含义化"——任何模块（LED / 电机 / 屏幕）注册回调即可收消息，serial.c 不再 include 任何业务模块；
- **输入**：各模块调用 `Serial_RegisterRecvCallback` 注册的回调；
- **输出**：每条收到的消息依次回调所有已注册的处理函数；
- **运行方式**：这就是 [perfect_serial](../examples/perfect-serial.md) 中 `Serial_RegisterRecvCallback` + `Serial_Update` 的设计原型。

## 总结（Slide 11）

- 应充分**复用**已有的逻辑与功能；
- 互不相关的功能应能够**随意插拔**，不影响已有的逻辑；
- 要修改已有逻辑时，**改动应尽量小**。
