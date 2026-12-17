import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

for (const width of [1440, 768, 390, 320]) {
  test(`responsive and accessible at ${width}px`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 1000 })
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto('/')
    await expect(page.locator('h1:visible')).toHaveCount(1)
    await page.evaluate(() => document.fonts.ready)
    const terrain = page.locator('.hero-terrain')
    await expect(terrain).toBeVisible()
    expect(
      await terrain.evaluate(
        (image: HTMLImageElement) => image.complete && image.naturalWidth > 0,
      ),
    ).toBe(true)
    await page.screenshot({
      path: testInfo.outputPath('portfolio.png'),
      fullPage: true,
    })
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
    if (width < 640) {
      const menu = page.getByRole('button', { name: 'Menu', exact: true })
      await menu.click()
      await expect(page.getByRole('navigation')).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(menu).toBeFocused()
      await menu.click()
    }
    await page
      .getByRole('navigation')
      .getByRole('link', { name: 'Work', exact: true })
      .click()
    await expect(page).toHaveURL(/#work$/)
    expect(
      await page.evaluate(
        () => getComputedStyle(document.documentElement).scrollBehavior,
      ),
    ).toBe('auto')
    const aligned = page.getByRole('button', { name: '02 / Aligned' })
    await aligned.click()
    await expect(aligned).toHaveAttribute('aria-pressed', 'true')
    await expect(
      page.getByRole('img', {
        name: 'Aligned synthetic surface meshes overlap in a shared coordinate frame',
      }),
    ).toBeVisible()
    await page.getByRole('button', { name: '01 / Initial pose' }).click()
    await page.locator('.project summary').first().click()
    await expect(page.locator('.project details').first()).toHaveAttribute(
      'open',
      '',
    )
    await page.getByRole('slider').fill('100')
    await expect(page.locator('.figure-control')).toContainText('100°')
    const audit = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    expect(audit.violations).toEqual([])
    expect(errors).toEqual([])
  })
}

test('legacy links, keyboard navigation, reduced motion and print', async ({
  page,
}) => {
  await page.goto('/#/projects')
  await expect(page).toHaveURL(/#work$/)
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(
    page.getByRole('link', { name: 'Skip to content' }),
  ).toBeFocused()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    ),
  ).toBe('auto')
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.resume')).toBeVisible()
  await expect(page.locator('main')).toBeHidden()
})

test('clipboard success and error feedback', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/')
  await page.getByRole('button', { name: 'Copy email' }).click()
  await expect(page.getByRole('status')).toHaveText('Email copied')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'pmagapu5@gmail.com',
  )
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('Denied')) },
    })
  })
  await page.getByRole('button', { name: 'Copy email' }).click()
  await expect(page.getByRole('status')).toHaveText(
    'Copy unavailable. Use the email link.',
  )
})

test('public content remains readable without JavaScript', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('http://127.0.0.1:4173')
  await expect(
    page.getByRole('heading', { name: 'Mesh Alignment Engine' }).first(),
  ).toBeVisible()
  await page.locator('.project summary').first().click()
  await expect(page.locator('.project details').first()).toHaveAttribute(
    'open',
    '',
  )
  await context.close()
})
