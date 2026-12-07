from playwright.sync_api import sync_playwright

def test():
    errors = []
    logs = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.on('console', lambda msg: logs.append(f'[{msg.type}] {msg.text}'))
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.goto('http://127.0.0.1:8000/')
        page.wait_for_timeout(1000)
        tabs = page.query_selector_all('.tab')
        print(f"Total tabs: {len(tabs)}")
        for t in tabs:
            print("Tab:", t.inner_text().replace('\n', ' '))
            if "English" in t.inner_text():
                print("Clicking tab...")
                t.click()
                break
        page.wait_for_timeout(1500)
        content = page.inner_html('#englishScreenContent')
        print('English content length:', len(content))
        print('Screen active class:')
        for s in page.query_selector_all('.screen'):
            print(s.get_attribute('id'), s.get_attribute('class'))
        print('Console logs:', logs)
        print('Errors:', errors)
        browser.close()

if __name__ == '__main__':
    test()
