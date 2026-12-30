import { ref, computed, onBeforeUnmount } from 'vue'

/**
 * После N неудачных попыток входа подряд блокирует кнопку на lockSeconds секунд
 * (домашнее задание занятия 9).
 */
export function useLoginThrottle({ maxAttempts = 3, lockSeconds = 10 } = {}) {
  const failedAttempts = ref(0)
  const secondsLeft = ref(0)
  let timer = null

  const locked = computed(() => secondsLeft.value > 0)

  function stopTimer() {
    clearInterval(timer)
    timer = null
  }

  function registerFailure() {
    failedAttempts.value++
    if (failedAttempts.value < maxAttempts) return
    failedAttempts.value = 0
    secondsLeft.value = lockSeconds
    stopTimer()
    timer = setInterval(() => {
      secondsLeft.value--
      if (secondsLeft.value <= 0) stopTimer()
    }, 1000)
  }

  function reset() {
    failedAttempts.value = 0
  }

  onBeforeUnmount(stopTimer)

  return { failedAttempts, secondsLeft, locked, registerFailure, reset, maxAttempts }
}
