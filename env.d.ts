/// <reference types="node" />

declare namespace NodeJS {
  interface ProcessEnv {
    MONGODB_URI?: string
    /** Production: set khi chạy server (override runtimeConfig.mongodbUri) */
    NUXT_MONGODB_URI?: string
  }
}

