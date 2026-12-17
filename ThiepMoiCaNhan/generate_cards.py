"""
Script tạo hàng loạt thiệp mời tốt nghiệp cá nhân trong thư mục ThiepMoiCaNhan/.
Chạy lại lệnh `python ThiepMoiCaNhan/generate_cards.py` bất cứ khi nào thêm tên mới vào danh sách GUESTS.
"""

from pathlib import Path
import html
import json
import re
import unicodedata

BASE_DIR = Path(__file__).resolve().parent.parent
OUT_DIR = Path(__file__).resolve().parent
TEMPLATE_PATH = BASE_DIR / "index.html"
GITHUB_PAGES_BASE = "https://trieu22676191.github.io/ThuMoi/ThiepMoiCaNhan"

GUESTS = [
    "Kim Truyền",
    "Phú Triệu",
    "Hải Đăng",
    "Vĩnh Kỳ",
    "Hoàng Sơn",
    "Minh Thư",
    "Minh Trang",
    "Diễm Quỳnh",
    "Phú Hưng",
]


def slugify_vi(name: str) -> str:
    text = name.strip().replace("Đ", "D").replace("đ", "d")
    text = unicodedata.normalize("NFD", text)
    text = "".join(ch for ch in text if unicodedata.category(ch) != "Mn")
    text = re.sub(r"[^a-zA-Z0-9]+", "-", text).strip("-").lower()
    return text


def build_guest_html(template: str, guest_name: str) -> str:
    safe_name = html.escape(guest_name, quote=True)
    js_guest_obj = json.dumps(
        {"name": guest_name, "assetBase": "../"}, ensure_ascii=False
    )

    page = template

    # 1. Cập nhật tiêu đề & Open Graph cho link preview Zalo / Messenger
    page = re.sub(
        r"<title>.*?</title>",
        f"<title>Thiệp mời tốt nghiệp gửi {safe_name} — Ngọc Mỹ</title>",
        page,
        count=1,
        flags=re.DOTALL,
    )
    page = re.sub(
        r'<meta\s+property="og:title"\s+content="[^"]*"\s*/>',
        f'<meta property="og:title" content="Thiệp mời tốt nghiệp gửi {safe_name} — Ngọc Mỹ" />',
        page,
        count=1,
    )
    page = re.sub(
        r'<meta\s+property="og:description"\s+content="[^"]*"\s*/>',
        f'<meta property="og:description" content="Trân trọng kính mời {safe_name} đến chung vui lễ tốt nghiệp của Ngọc Mỹ tại Trường ĐH GTVT TP.HCM." />',
        page,
        count=1,
    )

    # 2. Chuyển toàn bộ đường dẫn tương đối ./ thành ../ để dùng chung tài nguyên gốc
    page = page.replace('href="./styles.css', 'href="../styles.css')
    page = page.replace('src="./assets/', 'src="../assets/')
    page = page.replace('src="./config.js', 'src="../config.js')
    page = page.replace(
        '<script src="./app.js',
        f"<script>window.GUEST_INVITE = {js_guest_obj};</script>\n    <script src=\"../app.js",
    )

    # 3. Hiển thị sẵn tên khách mời trong HTML tĩnh (không bị chớp khi tải)
    page = page.replace(
        'id="envelope-guest-badge"\n            style="display: none"',
        'id="envelope-guest-badge"',
    )
    page = page.replace(
        '<span class="envelope-guest-name" id="envelope-guest-name"></span>',
        f'<span class="envelope-guest-name" id="envelope-guest-name">{safe_name}</span>',
    )
    page = page.replace(
        "Gửi bạn của mình,",
        f"Gửi {safe_name},",
        1,
    )
    page = page.replace(
        'id="inv-guest-line"\n              style="display: none"',
        'id="inv-guest-line"',
    )
    page = page.replace(
        '<strong id="inv-guest-name"></strong>',
        f'<strong id="inv-guest-name">{safe_name}</strong>',
    )
    page = page.replace(
        'id="guest-name"\n                  name="guestName"',
        f'id="guest-name"\n                  name="guestName"\n                  value="{safe_name}"',
    )

    return page


def build_directory_index(guest_records: list[dict]) -> str:
    cards_html = []
    for idx, rec in enumerate(guest_records, start=1):
        safe_name = html.escape(rec["name"], quote=True)
        filename = rec["filename"]
        full_url = f"{GITHUB_PAGES_BASE}/{filename}"
        share_msg = (
            f"Chào {rec['name']} nha, sắp tới Ngọc Mỹ làm lễ tốt nghiệp tại Trường ĐH Giao thông vận tải TP.HCM. "
            f"Mình gửi {rec['name']} tấm thiệp mời nhỏ này, mong {rec['name']} sắp xếp đến chung vui và chụp ảnh kỷ niệm cùng mình nhé: {full_url}"
        )
        cards_html.append(
            f"""
            <article class="guest-item">
              <div class="guest-meta">
                <span class="guest-index">{idx:02d}</span>
                <div>
                  <h2 class="guest-name">{safe_name}</h2>
                  <p class="guest-file">{filename}</p>
                </div>
              </div>
              <div class="guest-actions">
                <a class="btn btn-primary" href="./{filename}" target="_blank" rel="noopener">Mở thiệp ↗</a>
                <button type="button" class="btn btn-ghost" data-copy="{html.escape(full_url, quote=True)}">Copy link</button>
                <button type="button" class="btn btn-ghost" data-copy="{html.escape(share_msg, quote=True)}">Copy lời mời</button>
              </div>
            </article>"""
        )

    return f"""<!doctype html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Danh sách Thiệp Mời Cá Nhân — Ngọc Mỹ</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Great+Vibes&family=Montserrat:wght@400;500;600&display=swap"
      rel="stylesheet"
    />
    <style>
      *, *::before, *::after {{ box-sizing: border-box; margin: 0; padding: 0; }}
      body {{
        min-height: 100vh;
        background:
          linear-gradient(rgba(5, 7, 11, 0.72), rgba(5, 7, 11, 0.86)),
          url("../assets/bg-floral.jpg") center / cover fixed no-repeat;
        color: #fcf7ef;
        font-family: "Cormorant Garamond", Georgia, serif;
        padding: 36px 16px 56px;
        display: flex;
        justify-content: center;
      }}
      .wrap {{
        width: 100%;
        max-width: 720px;
      }}
      header {{
        text-align: center;
        margin-bottom: 28px;
      }}
      .title {{
        font-family: "Great Vibes", cursive;
        font-size: clamp(2.4rem, 8vw, 3.3rem);
        font-weight: 400;
        color: #fffaf0;
        text-shadow: 0 3px 18px rgba(255, 250, 240, 0.25);
        margin-bottom: 6px;
      }}
      .subtitle {{
        font-family: "Montserrat", sans-serif;
        font-size: 0.82rem;
        letter-spacing: 0.08em;
        color: rgba(252, 247, 239, 0.75);
      }}
      .list {{
        display: flex;
        flex-direction: column;
        gap: 12px;
      }}
      .guest-item {{
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        padding: 16px 18px;
        border-radius: 14px;
        background: rgba(252, 247, 239, 0.96);
        color: #4f1712;
        border: 1px solid rgba(104, 33, 27, 0.16);
        box-shadow: 0 14px 32px rgba(0, 0, 0, 0.45);
      }}
      .guest-meta {{
        display: flex;
        align-items: center;
        gap: 14px;
      }}
      .guest-index {{
        width: 34px;
        height: 34px;
        border-radius: 50%;
        background: rgba(104, 33, 27, 0.1);
        color: #68211b;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-family: "Montserrat", sans-serif;
        font-size: 0.78rem;
        font-weight: 600;
        flex-shrink: 0;
      }}
      .guest-name {{
        font-size: 1.45rem;
        font-weight: 700;
        line-height: 1.15;
        color: #4f1712;
      }}
      .guest-file {{
        font-family: "Montserrat", sans-serif;
        font-size: 0.7rem;
        color: #7f342d;
        margin-top: 2px;
      }}
      .guest-actions {{
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }}
      .btn {{
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 7px 14px;
        border-radius: 999px;
        font-family: "Montserrat", sans-serif;
        font-size: 0.74rem;
        font-weight: 600;
        text-decoration: none;
        cursor: pointer;
        transition: transform 0.15s ease, background-color 0.2s ease, border-color 0.2s ease;
      }}
      .btn:active {{ transform: scale(0.97); }}
      .btn-primary {{
        background: #252b42;
        color: #ffffff;
        border: 1px solid #252b42;
      }}
      .btn-primary:hover {{ background: #1a1f32; }}
      .btn-ghost {{
        background: transparent;
        color: #68211b;
        border: 1px solid rgba(104, 33, 27, 0.35);
      }}
      .btn-ghost:hover {{
        background: rgba(104, 33, 27, 0.08);
        border-color: #68211b;
      }}
      .btn-ghost.is-copied {{
        background: #68211b;
        color: #ffffff;
        border-color: #68211b;
      }}
      .back-row {{
        margin-top: 24px;
        text-align: center;
      }}
      .back-link {{
        color: rgba(252, 247, 239, 0.85);
        font-family: "Montserrat", sans-serif;
        font-size: 0.78rem;
        text-decoration: underline;
        text-underline-offset: 4px;
      }}
    </style>
  </head>
  <body>
    <main class="wrap">
      <header>
        <h1 class="title">Thiệp Mời Cá Nhân</h1>
        <p class="subtitle">Danh sách {len(guest_records)} thiệp riêng để gửi từng người bạn — Ngọc Mỹ</p>
      </header>
      <section class="list">{"".join(cards_html)}
      </section>
      <div class="back-row">
        <a class="back-link" href="../index.html">← Quay lại thiệp mời bản chung</a>
        &nbsp;&nbsp;·&nbsp;&nbsp;
        <a class="back-link" href="../phan-hoi.html">Xem danh sách đã phản hồi →</a>
      </div>
    </main>
    <script>
      document.querySelectorAll("[data-copy]").forEach((btn) => {{
        btn.addEventListener("click", async () => {{
          const text = btn.getAttribute("data-copy");
          const original = btn.textContent;
          try {{
            await navigator.clipboard.writeText(text);
            btn.textContent = "Đã copy ✓";
            btn.classList.add("is-copied");
            setTimeout(() => {{
              btn.textContent = original;
              btn.classList.remove("is-copied");
            }}, 1600);
          }} catch (_) {{
            window.prompt("Sao chép nội dung bên dưới:", text);
          }}
        }});
      }});
    </script>
  </body>
</html>
"""


def main() -> None:
    template = TEMPLATE_PATH.read_text(encoding="utf-8")
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    records = []
    for name in GUESTS:
        slug = slugify_vi(name)
        filename = f"{slug}.html"
        out_file = OUT_DIR / filename
        out_file.write_text(build_guest_html(template, name), encoding="utf-8")
        records.append({"name": name, "slug": slug, "filename": filename})
        print(f"Generated: {out_file}")

    index_file = OUT_DIR / "index.html"
    index_file.write_text(build_directory_index(records), encoding="utf-8")
    print(f"Generated: {index_file}")


if __name__ == "__main__":
    main()
