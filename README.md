# bensu.blog

Jekyll ile çalışan kişisel blog. GitHub Pages siteyi her değişiklikte otomatik olarak yeniden oluşturur (1-2 dakika).

## Kontrol paneli: bensu.blog/panel

| Ne | Nerede | Giriş |
|---|---|---|
| Yazı ekle / düzenle / sil | bensu.blog/admin | GitHub erişim anahtarı (token) |
| Ziyaretçi istatistikleri | bensublog.goatcounter.com | GoatCounter şifren |
| Aboneler ve bülten | buttondown.com | Buttondown şifren |

### Yazı paneline ilk giriş (bir kez yapılır)
1. GitHub'da: Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token
2. Repository access: **Only select repositories → Bensublog**
3. Permissions → Repository permissions → **Contents: Read and write**
4. Oluşan anahtarı kopyala, bensu.blog/admin adresinde "Sign In with Token" seçeneğine yapıştır.
Anahtarı kimseyle paylaşma; kaybolursa GitHub'dan silip yenisini oluşturabilirsin.

## Dosya yapısı
- `_posts/` → yazılar (panelden eklenenler buraya kaydedilir)
- `_layouts/`, `_includes/` → sayfa şablonları
- `css/style.css` → tasarım
- `js/main.js` → menü, filtre ve arama
- `_config.yml` → site başlığı, kategoriler, Instagram, istatistik kodu
- `admin/` → yazı paneli ayarları, `panel/` → kontrol paneli sayfası

Yeni kategori eklemek için hem `_config.yml` içindeki `categories_list` satırına hem de `admin/config.yml` içindeki kategori seçeneklerine ekle.
