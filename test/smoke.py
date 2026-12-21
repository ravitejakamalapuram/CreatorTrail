from pathlib import Path
from playwright.sync_api import sync_playwright
import tempfile

with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width":375,"height":812})
    errors, requests = [], []
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("request",lambda r:requests.append(r.url))
    page.on("dialog",lambda d:d.accept())
    page.set_default_timeout(2500)
    page.goto(Path("CreatorTrail.html").resolve().as_uri())
    print(errors)
    page.fill('[name=title]', '<b>Story</b>')
    page.fill('[name=test]', 'Opening line')
    page.fill('[name=cost]', '12.30')
    page.click('#create button')
    assert page.locator('#list b').count()==0
    for _ in range(6):
        page.click('#queue button')
    page.fill('[name=note]','Try this again')
    page.click('#record .primary')
    page.reload()
    assert 'Try this again' in page.inner_text('#list')
    assert '2 releases' in page.inner_text('#stats')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    with page.expect_download() as dl:
        page.click('#backup')
    path=Path(tmp)/'backup.json'
    dl.value.save_as(path)
    page.click('[data-remove]')
    page.set_input_files('#file',path)
    page.wait_for_selector('[data-remove]')
    path.write_text('{"version":1,"projects":[{}]}')
    page.set_input_files('#file',path)
    page.wait_for_selector('#notice:has-text("Invalid backup")')
    assert 'Try this again' in page.inner_text('#list')
    page.click('[data-remove]')
    page.set_viewport_size({"width":1280,"height":800})
    page.click('#sample')
    assert page.locator('#queue button').count()==3
    assert not errors and not any(u.startswith('http') for u in requests), (errors,requests)
    browser.close()
    print('Browser smoke passed')
