import type { Lesson } from "../types.ts";

export const mainCircuitLesson: Lesson = {
  id: "lesson-main-circuit",
  title: "주회로 읽기",
  icon: "🌀",
  questions: [
    {
      type: "choice",
      prompt: "주회로는 무엇을 하는 회로일까요?",
      choices: [
        { id: "motor", text: "3상 전기를 전동기(모터)까지 보내는 굵은 길이에요" },
        { id: "control", text: "버튼과 램프로 MC 코일을 켜고 끄는 길이에요" },
        { id: "alarm", text: "EOCR이 트립되면 경보를 울리는 길이에요" },
      ],
      answer: "motor",
      explain:
        "주회로는 L1 · L2 · L3 세 상을 전동기까지 보내요. 버튼 · 코일 · 램프가 있는 쪽은 제어회로이고, 제어회로가 MC를 켜야 주회로가 이어져요.",
    },
    {
      type: "choice",
      prompt: "공개문제 주회로는 전원에서 전동기까지 어떤 순서로 이어질까요?",
      choices: [
        { id: "order", text: "MCCB → EOCR → MC 주접점 → 전동기" },
        { id: "mc-first", text: "MC 주접점 → MCCB → 전동기 → EOCR" },
        { id: "eocr-last", text: "전동기 → MCCB → MC 주접점" },
      ],
      answer: "order",
      explain:
        "맨 앞의 MCCB로 전기를 넣고, EOCR이 전류를 재고, MC 주접점이 붙었다 떨어지며 전동기를 돌리고 세워요. 공개문제는 EOCR 뒤에서 MC1(M1) · MC2(M2)로 갈라져요.",
    },
    {
      type: "terminal",
      prompt: "MCCB에서 전원(L1 · L2 · L3)이 들어오는 단자 세 개를 골라 보세요.",
      device: "MCCB",
      answer: ["1", "3", "5"],
      explain: "윗줄 홀수 1 · 3 · 5가 전원 쪽, 아랫줄 짝수 2 · 4 · 6이 부하 쪽이에요.",
    },
    {
      type: "terminal",
      prompt: "MC 주접점에서 전동기 쪽으로 나가는 단자 세 개를 골라 보세요.",
      device: "MC",
      answer: ["7", "8", "9"],
      explain: "주접점은 1-7, 2-8, 3-9예요. 윗줄 1 · 2 · 3으로 들어와서 아랫줄 7 · 8 · 9로 나가요.",
    },
    {
      type: "choice",
      prompt: "L1상은 전동기 단자대의 어느 단자로 가야 할까요?",
      choices: [
        { id: "u", text: "U" },
        { id: "v", text: "V" },
        { id: "w", text: "W" },
      ],
      answer: "u",
      explain: "L1-U, L2-V, L3-W로 짝지어요. 처음부터 끝까지 세 상의 순서를 그대로 지켜야 해요.",
    },
    {
      type: "choice",
      prompt: "주회로에서 두 상(예: L1과 L2)을 서로 바꿔 이으면 어떻게 될까요?",
      choices: [
        { id: "reverse", text: "전동기가 거꾸로 돌아요" },
        { id: "faster", text: "전동기가 더 빨리 돌아요" },
        { id: "same", text: "아무 차이가 없어요" },
      ],
      answer: "reverse",
      explain: "3상에서 두 상을 바꾸면 회전 방향이 반대가 돼요. 시험에서는 오결선이니 상 순서를 꼭 지키세요.",
    },
    {
      type: "choice",
      prompt: "공개문제에서 제어회로 전원은 어디서 받을까요?",
      choices: [
        { id: "fuse", text: "MCCB 부하 쪽 L1 · L2에서 퓨즈(F)를 거쳐서" },
        { id: "motor", text: "전동기 단자대 U · V에서" },
        { id: "mc", text: "MC 주접점 7 · 8에서" },
      ],
      answer: "fuse",
      explain:
        "MCCB 2 · 4를 퓨즈 1 · 2로 받고, 퓨즈 3 · 4가 제어회로 맨 위 선(L1) · 맨 아래 선(L2)이 돼요. MC 뒤에서 받으면 MC가 꺼질 때 제어회로도 꺼져 버려요.",
    },
    {
      type: "terminal",
      prompt: "퓨즈(F)에서 제어회로 쪽으로 나가는 단자 두 개를 골라 보세요.",
      device: "FUSE",
      answer: ["3", "4"],
      explain: "윗줄 1 · 2로 MCCB의 L1 · L2를 받고, 아랫줄 3 · 4가 제어회로로 나가요.",
    },
    {
      type: "choice",
      prompt: "EOCR이 트립되면 전동기는 어떻게 멈출까요?",
      choices: [
        { id: "via-mc", text: "EOCR 10-4가 떨어져 MC 코일이 꺼지고, MC 주접점이 떨어져요" },
        { id: "main-cut", text: "EOCR 주회로 1-7 · 2-8 · 3-9가 직접 끊어져요" },
        { id: "mccb", text: "MCCB가 저절로 내려가요" },
      ],
      answer: "via-mc",
      explain:
        "EOCR 주회로는 전류를 재기만 해요. 트립되면 제어회로의 10-4가 떨어져 MC가 꺼지고, 그래서 주접점이 떨어져 전동기가 멈춰요.",
    },
  ],
};
