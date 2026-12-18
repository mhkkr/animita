/** @type {import('next').NextConfig} */

module.exports = {
  agentRules: false, // next dev が AGENTS.md を作らない
  images: {
    disableStaticImages: true, // importした画像の型定義設定を無効にする
  }
};
