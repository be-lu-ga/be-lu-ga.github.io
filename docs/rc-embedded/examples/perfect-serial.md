---
type: note
domain: learn
description: 实战串口驱动：环形队列、空闲中断、DMA、观察者与短临界区的完整实现与逐行解析。
tags: [重点]
related:
  - /rc-embedded/lectures/05-design-patterns
  - /stm32/v1-drivers/14-dma
  - /stm32/v1-drivers/13-uart-framed-protocol
  - /knowledge/topics/communication-and-buffers
---

# perfect_serial — 实战级串口驱动模块

> 例程目录：`tutorials/perfect_serial` · 配套课件：[嵌入式设备通信](../lectures/04-communication.md)、[嵌入式软件设计模式](../lectures/05-design-patterns.md)
>
> **【重点内容】**（README 原文标记）：功能较完善的、实战级的串口驱动模块。建议同学们仔细阅读并尝试理解（可使用 AI 进行分析讲解），体会其中的工程思想。版本号 `serial.c: 2026/12/6`。

## 功能

功能较完善的、实战级的串口驱动模块。（README 原文）

**特性**（README 原文）：

1. 支持多个串口的收发任务；
2. 基于串口空闲中断与**循环缓冲队列**，实现非阻塞的收发操作；
3. 支持**格式化消息发送**；
4. 应用**观察者模式**的接收消息处理机制；
5. 实用功能：**串口透传与串口镜像**。

## 设计要点（读代码前先看这里）

- **发送**：`Serial_TxDataQueue` 把消息拷入环形队列即返回；`Serial_Update`（事件循环内）发现不忙就启动一次 DMA/IT 发送；发完中断回调 `HAL_UART_TxCpltCallback` 出队并清忙碌标志——**全链路无阻塞**；
- **接收**：`HAL_UARTEx_RxEventCallback`（空闲/满事件，忽略 DMA 半传输事件）把整条消息入队后立即重启接收；`Serial_Update` 在主循环里消费队首消息 → 透传 → 回调所有观察者 → 镜像 → 出队；
- **竞态保护**：出队时用 `__get_PRIMASK / __disable_irq / __set_PRIMASK` 短临界区清"队列满"标志（呼应 [race_condition](./race-condition.md)）；
- **DMA / IT 自适应**：`start_recv` / `CheckUartTxData` 按 `hdmarx / hdmatx` 是否挂接自动选择 DMA 或中断方式；
- **错误恢复**：`HAL_UART_ErrorCallback` 清 ORE 标志后丢弃半包并重启接收；
- **可配置**：串口数、缓冲区大小全部在 `serial.h` 的 `SerialConfig` 区（README："在 serial.h 中定义使用的串口数量、缓冲区大小等参数。这些参数对内存占用有影响"）。

## 使用方式（README 原文）

1. 在 `serial.h` 中定义使用的串口数量、缓冲区大小等参数。这些参数对内存占用有影响；
2. 在初始化部分，调用 `Serial_Register`，开启需要的串口，并分配编号；
3. 在事件循环内调用 `Serial_Update`；
4. 需要发送串口消息时，根据需求，调用接口：

| 接口 | 功能 |
| :---- | :---- |
| `Serial_TxData` | 阻塞发送指定数量的字节 |
| `Serial_TxDataf` | 阻塞发送格式化字符串 |
| `Serial_TxDataQueue` | 将待发送的指定数量的字节添加至缓冲队列 |
| `Serial_TxDataQueuef` | 将待发送的格式化字符串添加至缓冲队列 |

5. 接收处理：通过 `Serial_RegisterRecvCallback` 注册消息接收回调函数。回调函数需满足格式：

```c
void handler(uint8_t index, uint8_t* data, uint16_t len);
```

## 串口透传与串口镜像（README 原文）

串口透传与串口镜像是两种特殊的收发绑定机制，可用于跨设备调试等场景。

![串口透传与串口镜像示意（例程 docs/serial.bmp）](/rc/serial-transparency.png)

### 串口透传

串口透传，指将一个端口（源）收到的消息，直接转发到另一个端口（目标）。具体地，源端口收到的消息在交由 `RxDataCallback` 处理前，将原封不动地转发到目标端口。因此，对于**外界的交互者**而言，源端口与目标端口之间**等同于透明通道**。

源端口与目标端口可以相同。在此情况下，该端口变为一个"复读机"。这通常用于测试串口驱动本身功能是否正常。

一个源端口可以对应多个目标端口。在此情况下，源端口收到的消息，会同时转发到所有目标端口。多个源端口也可以对应同一个目标端口。在此情况下，每个源端口收到的消息，都会被转发到目标端口。

可通过 `Serial_SetTransparent` 接口配置串口透传关系：

```c
Serial_SetTransparent(1, 2, 1); // 源为串口1，目标为串口2，开启透传
```

值得注意的是，通过 `Serial_SetTransparent` 配置的源与目标的关系默认是**单向**的而非对称的。目标端口收到的消息，不会默认被转发到源端口。可通过交换两端口顺序调用两次 `Serial_SetTransparent`，使两端口互为源与目标的关系，以实现对称的透传。

### 串口镜像

串口镜像，指将源端口的**对外交互行为**复制到目标端口。具体地，若目标端口收到消息，则源端口的 `RxDataCallback` 也会被调用；若从源端口向外发送消息，则目标端口也会发送相同的消息。因此，从外界交互者看来，两端口**都具有源端口的行为模式**。

（举例：若串口1上实现了一个命令行功能，现希望通过串口5也能访问命令行，即可将串口1配置为源，将串口5配置为目标。此时，就"命令行"这一种行为模式而言，两个端口对于外界的交互者而言，行为完全相同）

源端口与目标端口可以相同。在此情况下，若从源端口发送消息，消息将从该端口被发送两次；该端口收到的消息将被解析两次。

一个源端口可以对应多个目标端口。在此情况下，这些端口的行为都相同。通常这用于多个上位机控制一个下位机的情境。多个源端口可以镜像到一个目标端口。在此情况下，目标端口具有所有源端口的行为模式的叠加。通常这用于同时监听多个串口的发送行为。

可通过 `Serial_SetMirror` 接口配置串口镜像关系；通过 `Serial_SetMirror` 配置的源与目标的关系同样默认是单向的。

## 硬件配置

| 项目 | 配置 |
| --- | --- |
| 串口 | USART1，115200-8-N-1，PA9 = TX，PA10 = RX |
| DMA | RX = DMA1 Channel5（外设→内存），TX = DMA1 Channel4（内存→外设），均 Normal 模式 |
| 中断 | USART1 / DMA1 Ch4 / DMA1 Ch5 全局中断 |
| 按键 | PA1（经 button 模块注册） |
| LED | PA0，低电平点亮 |

## 源码（逐字收录）

`Core/Inc/serial.h`：

```c
// version: 2026/12/6

# ifndef __SERIAL_H__
# define __SERIAL_H__

# include "main.h"

/* USER CODE BEGIN SerialConfig */

# define UART_RX_BUF_SIZE    128	// 单个接收缓冲区的大小
# define UART_TX_BUF_SIZE    128	// 单个发送缓冲区的大小
# define MAX_UART_BUF_NUM    4		// 缓冲队列含有的Buffer数量（即最多存储的消息条数）
# define MAX_UART_USED_NUM   3		// 此工程中需使用的串口数（决定串口缓冲区的数量，此参数将一定程度上地影响存储空间占用情况）

/* USER CODE END SerialConfig */

/* 串口配置 */

uint8_t Serial_Register(uint8_t index, UART_HandleTypeDef* huartx);
uint8_t Serial_SetTransparent(uint8_t index1, uint8_t index2, uint8_t status);
uint8_t Serial_SetMirror(uint8_t index1, uint8_t index2, uint8_t status);
uint8_t Serial_RegisterRecvCallback(void (*handler)(uint8_t index, uint8_t* data, uint16_t len));

/* 串口发送 */

uint8_t Serial_TxData(uint8_t index, uint8_t* buf, uint32_t len);
uint8_t Serial_TxDataf(uint8_t index, const char* format, ...);
uint8_t Serial_TxDataQueue(uint8_t index, uint8_t* buf, uint32_t len);
uint8_t Serial_TxDataQueuef(uint8_t index , const char *format, ...);

/* 串口任务(应置于事件循环中) */

void Serial_Update(void);

# endif
```

`Core/Src/serial.c`（全文 484 行，逐字）：

```c
// version: 2026/12/6

# include <string.h>
# include <stdio.h>
# include <stdarg.h>
# include "serial.h"

# define MAX_UART_PORT_NUM   6		// 常见型号的最大串口数
# define MAX_RECV_HANDLER_NUM 10	// 接收回调函数的最大数量

/* 串口端口信息 */
typedef struct{
	UART_HandleTypeDef* huart;		// 串口句柄(为0表示该序号未注册)
	uint8_t buf_index;				// 对应缓冲区在Serial_buf中的下标
}Serial_Port_t;

/* 循环缓冲队列 */
typedef struct{
	/* 发送队列 */
	uint8_t	tx_buf[ MAX_UART_BUF_NUM ][ UART_TX_BUF_SIZE ];	// 发送队列
	uint32_t tx_buf_size[ MAX_UART_BUF_NUM ];    // 发送队列中各个缓冲区存有的字节数
	volatile uint32_t tx_buf_head;	// 发送队列头指针
	volatile uint32_t tx_buf_tail;	// 发送队列尾指针
	volatile uint32_t tx_buf_full;	// 发送队列满标志位
	volatile uint32_t tx_busy;		// 发送忙碌标志位

    /* 接收队列 */
	uint8_t rx_buf[ MAX_UART_BUF_NUM ][ UART_RX_BUF_SIZE ];	// 接收队列
	uint32_t rx_buf_size[ MAX_UART_BUF_NUM ];    // 接收队列中各个缓冲区存有的字节数
	volatile uint32_t rx_buf_head;	// 接收队列头指针
	volatile uint32_t rx_buf_tail;	// 接收队列尾指针
	volatile uint32_t rx_buf_full;	// 接收队列已满标志位
	volatile uint8_t rx_buf_full_irq;	// 接收队列满中断标志位
}Serial_Buf_t;

/* 已注册的串口，下标即串口序号，下标0不使用 */
static Serial_Port_t serial_ports[MAX_UART_PORT_NUM + 1];

/* 已分配的缓冲区数量 */
static uint8_t buf_cnt = 0;

/* 数组Serial_buf存有所有的Serial_buf_t(串口缓冲队列)变量 */
Serial_Buf_t Serial_buf[MAX_UART_USED_NUM];

/* 串口透传映射表(下标即串口序号) */
uint8_t transparent_table[MAX_UART_PORT_NUM + 1][MAX_UART_PORT_NUM + 1] = {0};
uint8_t transparent_cnt = 0;

/* 串口镜像映射表(下标即串口序号) */
uint8_t mirror_table[MAX_UART_PORT_NUM + 1][MAX_UART_PORT_NUM + 1] = {0};
uint8_t mirror_cnt = 0;

/** 接收数据处理函数数组 */
void (*recv_handlers[MAX_RECV_HANDLER_NUM])(uint8_t index, uint8_t* data, uint16_t len);
uint8_t recv_handler_cnt = 0;

/**
 * @brief	判断特定序号的串口是否已被注册
 * @param	index 串口驱动的序号
 * @retval	已注册返回1，否则返回0
 */
static uint8_t Serial_IsUsed(uint8_t index){
	if(index == 0 || index > MAX_UART_PORT_NUM)return 0;
	if(serial_ports[index].huart == 0)return 0;
	return 1;
}

/**
 * @brief	获取串口对应的缓冲队列
 * @param	index 串口的序号
 * @retval	缓冲队列的地址
 */
static Serial_Buf_t* get_serial_buf(uint8_t index){
	return &Serial_buf[serial_ports[index].buf_index];
}

/**
 * @brief	初始化特定序号的串口的循环缓冲队列
 * @param	index 串口的序号
 */
static void Serial_BufInit(uint8_t index){
	Serial_Buf_t* serial_buf = get_serial_buf(index);

	/* 初始化接收队列 */
	memset(serial_buf->rx_buf, 0, sizeof(serial_buf->rx_buf));
	serial_buf->rx_buf_head = 0 ;		// 接收队列头指针置0
	serial_buf->rx_buf_tail = 0 ;		// 接收队列尾指针置0
	serial_buf->rx_buf_full = 0 ;		// 接收队列已满标志位置0
	serial_buf->rx_buf_full_irq = 0 ;	// 接收队列满中断标志位置0

	/* 初始化发送队列 */
	memset(serial_buf->tx_buf, 0, sizeof(serial_buf->tx_buf));
	serial_buf->tx_buf_head = 0 ;		// 发送队列头指针置0
	serial_buf->tx_buf_tail = 0 ;		// 发送队列尾指针置0
	serial_buf->tx_buf_full = 0 ;		// 发送队列已满标志位置0
	serial_buf->tx_busy = 0 ;			// 发送忙碌标志位置0
}

/**
 * @brief	以接收队列的队尾缓冲区为地址启动一次接收
 * @param	index 串口的序号
 */
static void start_recv(uint8_t index){
	Serial_Port_t* port = &serial_ports[index];
	Serial_Buf_t* serial_buf = get_serial_buf(index);
	uint8_t* rx_buf = serial_buf->rx_buf[serial_buf->rx_buf_tail];

	/* 根据是否链接了接收DMA句柄选择接收方式 */
	if(port->huart->hdmarx)HAL_UARTEx_ReceiveToIdle_DMA(port->huart, rx_buf, UART_RX_BUF_SIZE);
	else HAL_UARTEx_ReceiveToIdle_IT(port->huart, rx_buf, UART_RX_BUF_SIZE);
}

/**
 * @brief	查找串口句柄对应的串口序号
 * @param	huart 串口句柄
 * @retval	串口序号，未注册返回0
 */
static uint8_t huart2index(UART_HandleTypeDef* huart){
	for(uint8_t index = 1; index <= MAX_UART_PORT_NUM; index++){
		if(serial_ports[index].huart == huart)return index;
	}
	return 0;
}

/**
 * @brief	注册串口设备
 * @param	index 串口的序号
 * @param	huartx 串口句柄
 * @retval	成功返回0，失败返回非0值
 * @note	串口序号，提倡与实际外设序号一一对应(如USART1对应1)；
 */
uint8_t Serial_Register(uint8_t index, UART_HandleTypeDef* huartx){
	/* 检查参数是否合法 */
	if(index == 0 || index > MAX_UART_PORT_NUM)return 1;
	if(huartx == 0)return 2;
	if(Serial_IsUsed(index))return 3;

	/* 检查缓冲区是否已分配完 */
	if(buf_cnt >= MAX_UART_USED_NUM)return 4;

	/* 记录串口句柄并分配缓冲区 */
	serial_ports[index].huart = huartx;
	serial_ports[index].buf_index = buf_cnt++;
	Serial_BufInit(index);

	/* 开启串口接收 */
	start_recv(index);
	return 0;
}

/**
 * @brief	注册接收数据处理函数
 * @param	handler 接收数据处理函数指针
 * @retval	成功返回0，失败返回1
 */
uint8_t Serial_RegisterRecvCallback(void (*handler)(uint8_t index, uint8_t* data, uint16_t len)){
	if(recv_handler_cnt >= MAX_RECV_HANDLER_NUM)return 1;
	if(!handler)return 2;
	recv_handlers[recv_handler_cnt] = handler;
	recv_handler_cnt++;
	return 0;
}

/**
 * @brief   对接收到的消息进行处理
 * @param   index 串口编号
 * @param   buf 缓冲区地址
 * @param   len 数据长度
 */
static void RxDataCallback(uint8_t index, uint8_t* buf, uint32_t len){
	/* 调用接收回调函数 */
	for(uint8_t i = 0; i < recv_handler_cnt; i++){
		recv_handlers[i](index, buf, len);
	}
}

/**
 * @brief	接收队列满中断处理函数
 * @param	index UART编号(x)
 */
__attribute__((weak)) void RxFullCallback(uint8_t index){}

/**
 * @brief	重写串口接收事件回调函数
 * @note	HAL库在检测到空闲事件或接收缓冲区满时自动调用；DMA半传输事件并非完整消息，直接忽略
 */
void HAL_UARTEx_RxEventCallback(UART_HandleTypeDef* huart, uint16_t Size){
	/* 忽略DMA半传输事件 */
	if(HAL_UARTEx_GetRxEventType(huart) == HAL_UART_RXEVENT_HT)return;

	uint8_t index = huart2index(huart);
	if(index == 0)return;

	Serial_Buf_t* serial_buf = get_serial_buf(index);

	/* 记录本次接收的数据长度 */
	serial_buf->rx_buf_size[serial_buf->rx_buf_tail] = Size;
	if(serial_buf->rx_buf_tail == (MAX_UART_BUF_NUM - 1))serial_buf->rx_buf_tail = 0 ;
	else serial_buf->rx_buf_tail++;

	/* 如果接收缓冲队列已满，将接收缓冲队列已满标志位置1 */
	if(serial_buf->rx_buf_tail == serial_buf->rx_buf_head){
		serial_buf->rx_buf_full = 1 ;
		serial_buf->rx_buf_full_irq = 1 ;	// 接收缓冲队列满中断标志位置1
	}

	/* 重新启动串口接收 */
	start_recv(index);
}

/**
 * @brief	重写串口错误回调函数
 * @param	huart 串口句柄
 * @note	HAL库在接收出现错误(PE/NE/FE/ORE或DMA错误)时调用；清除错误标志后重新启动接收，
 *			当前未接收完整的缓冲区被丢弃
 */
void HAL_UART_ErrorCallback(UART_HandleTypeDef *huart){
	uint8_t index = huart2index(huart);
	if(index == 0)return;

	/* 清除错误标志(先读SR再读DR) */
	__HAL_UART_CLEAR_OREFLAG(huart);

	/* 丢弃未接收完整的缓冲区，重新启动串口接收 */
	start_recv(index);
}

/**
 * @brief   重写UART发送完成中断回调函数
 * @param   index 串口编号
 * @note	该函数在发送完一条消息后会自动被USARTx_IRQHandler或DMA1_Channelx_IRQHandler调用
 */
void HAL_UART_TxCpltCallback(UART_HandleTypeDef* huart){
	uint8_t index = huart2index(huart);
	if(index == 0)return;

	Serial_Buf_t* serial_buf = get_serial_buf(index);

	/* 原消息出队 */
	if(serial_buf->tx_buf_head == (MAX_UART_BUF_NUM - 1))serial_buf->tx_buf_head = 0 ;
	else serial_buf->tx_buf_head++;

	serial_buf->tx_buf_full = 0;	// 发送缓冲队列已满标志位置0
	serial_buf->tx_busy = 0;		// 发送忙碌标志位置0
}

/**
 * @brief   通过串口发送数据(阻塞式)
 * @param   uart_index 串口的编号
 * @param   buf 要发送的数据的地址
 * @param   len 要发送的数据的长度(字节数)
 * @retval  发送成功返回0，失败返回1
 * @note    本函数不操作缓冲区，调用后立即进行发送，会产生阻塞直至发送完成
 */
uint8_t Serial_TxData(uint8_t index, uint8_t* buf, uint32_t len){
	/* 检查参数是否合法 */
	if(!Serial_IsUsed(index))return 1;

	/* 调用HAL库函数进行阻塞式串口发送 */
	while(HAL_UART_Transmit(serial_ports[index].huart, buf, len, HAL_MAX_DELAY));

	/* 串口镜像 */
	for(uint8_t index2 = 1; index2 <= MAX_UART_PORT_NUM; index2++){
		if(mirror_table[index][index2]){
			while(HAL_UART_Transmit(serial_ports[index2].huart, buf, len, HAL_MAX_DELAY));
		}
	}

	return 0;
}

/**
 * @brief   通过串口发送格式化数据（阻塞式）
 * @param   uart_index 串口的编号
 * @param   format 格式化字符串
 * @param   ... 可变参数列表
 * @retval  发送成功返回0，失败返回非0值
 * @note    本函数不操作缓冲区，调用后立即进行发送，会产生阻塞直至发送完成；
 * 			若格式化字符串填充后长度超过UART_TX_BUF_SIZE，仍会发出被截断的内容
 */
uint8_t Serial_TxDataf(uint8_t index, const char* format, ...){
	char buffer[UART_TX_BUF_SIZE + 1];
	va_list args;
	va_start(args, format);
	int ret = vsnprintf(buffer, sizeof(buffer), format, args); // 将格式化字符串和可变参数列表转换为字符串
	va_end(args);

	if (ret < 0) {	// 格式化过程出错（例如编码错误）
        return 2;
    }
    if ((size_t)ret > sizeof(buffer) - 1) {	// 输出被截断，buffer中的内容不完整
		Serial_TxData(index, (uint8_t*)buffer, sizeof(buffer) - 1);
		return 3;
    }
	return Serial_TxData(index, (uint8_t*)buffer, (size_t)ret);
}

static uint8_t tx_data_queue(uint8_t index, uint8_t* buf, uint32_t len){
	/* 检查参数是否合法 */
	if(len > UART_TX_BUF_SIZE)return 2;
	if(!Serial_IsUsed(index))return 1;

	Serial_Buf_t* serial_buf = get_serial_buf(index);

	/* 检查发送缓冲队列是否已满 */
	if (serial_buf->tx_buf_full == 1 )return 3 ;

	/* 将数据从原地址拷贝到队列中的一个缓冲区里，并记录其长度 */
	memcpy(serial_buf->tx_buf[serial_buf->tx_buf_tail], buf, len);
	serial_buf->tx_buf_size[serial_buf->tx_buf_tail] = len;

	/* 更新队列尾指针 */
	if(serial_buf->tx_buf_tail == (MAX_UART_BUF_NUM - 1)){
		serial_buf->tx_buf_tail = 0;
	}else{
		serial_buf->tx_buf_tail++;
	}

	/* 如果发送缓冲队列已满，将队列已满标志位置1 */
	if ( serial_buf->tx_buf_tail == serial_buf->tx_buf_head){
		serial_buf->tx_buf_full = 1;
	}

	return 0;
}

/**
 * @brief   将数据添加到串口发送缓冲队列
 * @param   index 串口的编号
 * @param   buf 要发送的数据的地址
 * @param   len 要发送的数据的长度(字节数，不大于UART_TX_BUF_SIZE)
 * @retval  入队成功返回0，失败(参数不合法或队列已满)返回非0值
 * @note    本函数会将消息添加到UART发送缓冲队列中，但不会立即发送。在主循环中调用CheckUartTxData函数以检查缓冲队列并发送消息
 */
uint8_t Serial_TxDataQueue(uint8_t index, uint8_t* buf, uint32_t len){
	uint8_t result = tx_data_queue(index, buf, len);
  	if(result)return result;

	/* 串口镜像 */
	for(uint8_t index2 = 1; index2 <= MAX_UART_PORT_NUM; index2++){
		if(mirror_table[index][index2]){
			tx_data_queue(index2, buf, len);
		}
	}
	return 0;
}

/**
 * @brief   非阻塞格式化串口输出
 * @param   uart_index 串口的编号
 * @param   format 格式控制字符串
 * @param   ... 可变参数
 * @retval  入队成功返回1，失败(参数不合法或队列已满)返回非0值
 * @note    字符串长度不要超过UART_TX_BUF_SIZE
 */
uint8_t Serial_TxDataQueuef(uint8_t index , const char *format, ...){
	char buffer[UART_TX_BUF_SIZE + 1];
	va_list args;
	va_start(args, format);
	int ret = vsnprintf(buffer, sizeof(buffer), format, args); // 将格式化字符串和可变参数列表转换为字符串
	va_end(args);

	if (ret < 0) {	// 格式化过程出错（例如编码错误）
        return 2;
    }
    if ((size_t)ret > sizeof(buffer) - 1) {	// 输出被截断，buffer中的内容不完整
		Serial_TxData(index, (uint8_t*)buffer, sizeof(buffer) - 1);
		return 3;
    }
	return Serial_TxDataQueue(index, (uint8_t*)buffer, (size_t)ret);
}

/**
 * @brief	检查UART接收缓冲队列中是否有消息
 * @note	该函数在主循环中被调用，若检查到有消息，则消费队首的消息
 */
static void CheckUartRxData(void){
 	for (uint8_t index = 1; index <= MAX_UART_PORT_NUM; index++){
		if(!Serial_IsUsed(index))continue;
		Serial_Buf_t* serial_buf = get_serial_buf(index);

		/* 检查接收队列满中断标志位 */
		if (serial_buf->rx_buf_full_irq == 1){
			serial_buf->rx_buf_full_irq = 0;	// 清除接收队列满中断标志位
			RxFullCallback(index);	// 调用接收队列满中断处理函数
		}

		while(serial_buf->rx_buf_head != serial_buf->rx_buf_tail || serial_buf->rx_buf_full == 1){
			int32_t len = serial_buf->rx_buf_size[serial_buf->rx_buf_head];
			uint8_t* rx_buf = serial_buf->rx_buf[serial_buf->rx_buf_head];

			/* 透传 */
			for(uint8_t index2 = 1; index2 <= MAX_UART_PORT_NUM; index2++){
				if(transparent_table[index][index2] == 1){
					Serial_TxDataQueue(index2, rx_buf, len);
				}
			}

			RxDataCallback(index, rx_buf, len);

			/* 镜像 */
			for(uint8_t index1 = 1; index1 <= MAX_UART_PORT_NUM; index1++){
				if(mirror_table[index1][index] == 1){
					RxDataCallback(index1, rx_buf, len);
				}
			}

			/* 队首元素出队 */
			if(serial_buf->rx_buf_head == (MAX_UART_BUF_NUM - 1))serial_buf->rx_buf_head = 0;
			else serial_buf->rx_buf_head++;

			/* 接收缓冲队列已满标志位置0（关中断，防止竞态） */
			uint32_t primask = __get_PRIMASK();
			__disable_irq();
			if(serial_buf->rx_buf_head != serial_buf->rx_buf_tail)serial_buf->rx_buf_full = 0;
			__set_PRIMASK(primask);
		}
	}
}

/**
 * @brief  检查UART发送缓冲队列内是否有消息
 * @retval 无
 * @note   该函数在主循环中被调用，若检查到有消息，则发送队首的消息
 */
static void CheckUartTxData( void ){
 	for (uint8_t index = 1; index <= MAX_UART_PORT_NUM; index++){
		if(!Serial_IsUsed(index))continue;
		Serial_Buf_t* serial_buf = get_serial_buf(index);

		/* 检查发送忙碌标志位 */
		if (serial_buf->tx_busy == 1)continue;

		/* 检查发送缓冲队列是否为空 */
		if (serial_buf->tx_buf_full == 1 || serial_buf->tx_buf_head != serial_buf->tx_buf_tail){
			uint8_t len = serial_buf->tx_buf_size[serial_buf->tx_buf_head];	// 获取要发送的数据长度
			uint8_t* tx_buf = serial_buf->tx_buf[serial_buf->tx_buf_head]; 	// 获取缓冲区地址
			serial_buf->tx_busy = 1;		// 发送忙碌标志位置1

			/* 根据是否链接了发送DMA句柄选择发送方式 */
			if(serial_ports[index].huart->hdmatx)HAL_UART_Transmit_DMA(serial_ports[index].huart, tx_buf, len);
			else HAL_UART_Transmit_IT(serial_ports[index].huart, tx_buf, len);
		}
	}
}

/**
 * @brief	串口收发任务
 * @note	应置于事件循环中
 */
void Serial_Update(void){
	CheckUartRxData();
	CheckUartTxData();
}

/**
 * @brief	设置透传
 * @param	src 源
 * @param	dest 转发目标
 * @param	status 透传状态(1:开启, 0:关闭)
 * @retval	设置成功返回0，否则返回1
 */
uint8_t Serial_SetTransparent(uint8_t src, uint8_t dest, uint8_t status){
	if(!Serial_IsUsed(src) || !Serial_IsUsed(dest))return 1;
	status = !!status;
	transparent_table[src][dest] = status;
	if(status)transparent_cnt++; else transparent_cnt--;
	return 0;
}

/**
 * @brief	设置串口镜像
 * @param	src 镜像源
 * @param	dest 转发目标
 * @param	status 转发状态(1:开启, 0:关闭)
 * @retval	设置成功返回0，否则返回1
 */
uint8_t Serial_SetMirror(uint8_t src, uint8_t dest, uint8_t status){
	if(!Serial_IsUsed(src) || !Serial_IsUsed(dest))return 1;
	status = !!status;
	mirror_table[src][dest] = status;
	if(status)mirror_cnt++; else mirror_cnt--;
	return 0;
}
```

::: warning 逐字说明
`serial.c / serial.h` 内的缩进是**制表符**（Tab），本页按原文保留。`Serial_TxDataQueuef` 的返回值注释写"入队成功返回 1"而实现返回 0，注释与实现不一致处**按原文保留**（移植时以实现为准，成功 = 0，失败 = 非 0）。
:::

`Core/Src/common.c`（应用层演示，同时驱动串口与按键两个模块）：

```c
# include "main.h"
# include "common.h"
# include "usart.h"
# include "serial.h"
# include "button.h"

void user_serial_recv_callback(uint8_t index, uint8_t* data, uint16_t len){
    if(index == 1){
        if(len == 3 && data[0] == '1'){
            HAL_GPIO_WritePin(GPIOA, GPIO_PIN_0, GPIO_PIN_RESET);
            Serial_TxDataQueuef(1, "recv %d bytes, led is now on\r\n", len);
        }
        else if(len == 3 && data[0] == '0'){
            HAL_GPIO_WritePin(GPIOA, GPIO_PIN_0, GPIO_PIN_SET);
            Serial_TxDataQueuef(1, "recv %d bytes, led is now off\r\n", len);
        }
        else{
            Serial_TxDataQueuef(1, "recv %d bytes, invalid command, ignore\r\n", len);
        }
    }
}

void user_button_callback(GPIO_TypeDef* GPIOx, uint16_t GPIO_Pin, GPIO_PinState trigger_state){
    if(GPIOx == GPIOA && GPIO_Pin == GPIO_PIN_1 && trigger_state == GPIO_PIN_RESET){
        HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_0);
    }
}

void User_Init(void){
    HAL_GPIO_WritePin(GPIOA, GPIO_PIN_0, GPIO_PIN_RESET);

    Serial_Register(1, &huart1);
    Serial_RegisterRecvCallback(user_serial_recv_callback);

    Button_Register(GPIOA, GPIO_PIN_1);
    Button_RegisterCallback(user_button_callback);
}

void User_Tasks(void){
    Serial_Update();
    Button_Update();
}
```

（`button.c / button.h` 与 [perfect_switch](./perfect-switch.md) 完全相同，不重复收录。`usart.c / dma.c` 为 CubeMX 生成：USART1 115200-8-N-1 + RX/TX DMA（DMA1 Ch5 / Ch4）。）

## 输入输出与运行方式

- **输入**：
  - 串口 1 收到 **3 字节命令**（首字节 `'1'` 或 `'0'`，如 `1\r\n`）→ LED 开 / 关；
  - 其他任意消息 → 回复 `invalid command`；
  - PA1 按键按下 → 翻转 LED；
- **输出**：每条命令回复 `recv %d bytes, led is now on/off/...`（经发送队列非阻塞发出）；
- **运行方式**：烧录后串口终端 115200-8-N-1 发命令观察 LED 与回包；按键点按翻转 LED；
- **读法建议**（README）：建议仔细阅读并尝试理解（可使用 AI 进行分析讲解），**体会其中的工程思想**——环形缓冲、观察者、短临界区、DMA/IT 自适应、错误恢复，每一项都对应课件里的一个概念。
