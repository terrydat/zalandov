import * as Toast from 'vue-toastification'

const noop = () => {
  const fn = () => {}
  fn.success = fn
  fn.error = fn
  fn.warning = fn
  fn.info = fn
  return fn
}

export function useToast(eventBus?: unknown) {
  if (typeof Toast.useToast === 'function') {
    return Toast.useToast(eventBus)
  }
  return noop()
}
