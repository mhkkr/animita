/** @type {import('next').NextConfig} */

module.exports = {
  agentRules: false, // next dev が AGENTS.md を作らない
  turbopack: {}, // webpack 設定を残したまま next dev --turbo を使う
  webpack: (config) => {
    config.module.rules.push({
      test: /\.svg$/,
      use: [
        {
          loader: '@svgr/webpack',
        },
      ],
    });
    return config;
  },
  images: {
    disableStaticImages: true, // importした画像の型定義設定を無効にする
  }
};
