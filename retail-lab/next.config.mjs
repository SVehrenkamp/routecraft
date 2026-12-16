// The old browser query uses a same-origin rewrite to the lab's one page service.
// Both server renderers call that service directly.
export default {
  async rewrites() {
    return [{ source: '/fixture/page', destination: 'http://127.0.0.1:4191/page' }]
  }
}

