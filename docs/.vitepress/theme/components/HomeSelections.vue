<script setup lang="ts">
const shortcuts = [
  { text: '查一道 PTA 题', href: '/c/#\u{1F9E9}-pta-题解' },
  { text: '从电路读到 ADC', href: '/knowledge/topics/signal-impedance-sampling' },
  { text: '看串口为什么丢数据', href: '/knowledge/topics/communication-and-buffers' }
]

const picks = [
  {
    section: 'research', kind: '论文精读', title: 'Transformer', href: '/research/ai-core/transformer',
    question: '去掉循环结构后，一句话里相隔很远的两个词怎样交换信息？'
  },
  {
    section: 'knowledge', kind: '概念卡', title: '环形缓冲区', href: '/concepts/ring-buffer',
    question: '读写指针回到同一个位置，缓冲区到底是空了，还是满了？'
  },
  {
    section: 'build', kind: '开源项目导读', title: 'UICRM-Embedded', href: '/projects/uicrm-embedded',
    question: '从云台任务的入口出发，怎样在战队固件里找到一条电机控制链路？'
  }
]
</script>

<template>
  <nav class="r-hero-actions" aria-label="快捷入口">
    <a v-for="item in shortcuts" :key="item.href" :href="item.href">
      {{ item.text }} <span class="vpi-arrow-right" aria-hidden="true"></span>
    </a>
  </nav>

  <section class="r-sec" aria-labelledby="r-featured-title">
    <h2 id="r-featured-title" class="r-title">值得先看的三页</h2>
    <ul class="r-selected">
      <li v-for="pick in picks" :key="pick.href" class="r-pick" :class="`sec-${pick.section}`">
        <a :href="pick.href">
          <span class="r-pick-kind">{{ pick.kind }}</span>
          <h3 class="r-pick-name">{{ pick.title }}</h3>
          <p class="r-pick-why">{{ pick.question }}</p>
        </a>
      </li>
    </ul>
    <a class="r-lab" href="/knowledge/topics/interrupt-and-concurrency#key-hold">
      <span>我的实验计划 · 待验证</span>按住按键 3 秒，为什么 LED 还能继续闪？
    </a>
  </section>
</template>
