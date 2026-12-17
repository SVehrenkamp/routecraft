import { readFileSync } from 'node:fs'
import vm from 'node:vm'

// Exercise the real view/state functions without constructing a fake browser DOM.
// Browser event, focus and persistence behavior is covered by the browser suite.
export function workshopRuntime(saved = null, { reorder, current = null } = {}) {
  const files = ['migration', 'course', 'checkpoints', 'summit', 'progress', 'art', 'labs', 'walkthrough', 'app']
  const context = vm.createContext({
    console,
    localStorage: {
      getItem(name) { return name === 'routecraft.odyssey.v1' ? saved : name === 'routecraft.odyssey.v2' ? current : null },
      setItem() {}
    }
  })
  for (const name of files) {
    const source = readFileSync(new URL('../dist/' + name + '.js', import.meta.url), 'utf8')
      .split("document.addEventListener('click'")[0]
    vm.runInContext(source, context, { filename: name + '.js' })
    if (name === 'course' && reorder) vm.runInContext(reorder, context)
  }
  return expression => vm.runInContext(expression, context)
}
