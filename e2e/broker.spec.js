import { test, expect } from '@playwright/test'

const button = (page, name) => page.getByRole('button', { name, exact: true })
test('Redis 空批次可继续，游标和筛选词绑定，取消后迟到结果不会回填', async ({ page }) => {
  let resume
  const held = new Promise((resolve) => {
    resume = resolve
  })
  const requests = []
  await page.route('**/api/query', async (route) => {
    const body = route.request().postDataJSON()
    requests.push(body)
    if (body.action === 'detail') await held
    await route.fulfill({
      json:
        body.action === 'detail'
          ? { columns: ['值'], rows: [['late']] }
          : body.cursor
            ? { items: [{ name: 'cart:12' }], elapsedMs: 2 }
            : { items: [], cursor: '56', elapsedMs: 3 },
    })
  })
  await page.goto('/')
  await button(page, '连接 Redis').click()
  await page.getByLabel('匹配模式').fill('cart:*')
  await button(page, '连接并读取').click()
  await expect(page.locator('.br-list')).toContainText('本批没有匹配键')
  await page.getByLabel('匹配模式').fill('other:*')
  await button(page, '下一批').click()
  await button(page, 'cart:12').click()
  await expect.poll(() => requests.length).toBe(3)
  expect(requests[1]).toMatchObject({ cursor: '56', match: 'cart:*' })
  expect(requests[2]).toMatchObject({ action: 'detail', key: 'cart:12' })
  await button(page, '取消读取').click()
  resume()
  await button(page, '上一批').click()
  await expect(page.locator('.br-list')).toContainText('本批没有匹配键')
  await expect(page.locator('.br-inspect')).not.toContainText('late')
})
