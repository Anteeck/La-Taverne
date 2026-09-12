from PIL import Image
import os, shutil

ASSETS = os.path.join(os.path.dirname(__file__), '..', 'assets')
MAX_BG = (1080, 1920)
JPEG_QUALITY = 85

def has_transparency(img):
    if img.mode == 'RGBA':
        return img.getchannel('A').getextrema()[0] < 255
    return img.mode in ('LA', 'P') and 'transparency' in img.info

results = []
renamed = []

for fname in sorted(os.listdir(ASSETS)):
    if not fname.lower().endswith('.png'):
        continue
    fpath = os.path.join(ASSETS, fname)
    size_before = os.path.getsize(fpath)
    try:
        img = Image.open(fpath)
        transparent = has_transparency(img)
        w, h = img.size

        if not transparent:
            # Convertir en JPEG
            new_fname = fname[:-4] + '.jpg'
            new_path = os.path.join(ASSETS, new_fname)
            # Resize si trop grand
            if w > MAX_BG[0] or h > MAX_BG[1]:
                img.thumbnail(MAX_BG, Image.LANCZOS)
            rgb = img.convert('RGB')
            rgb.save(new_path, 'JPEG', quality=JPEG_QUALITY, optimize=True)
            size_after = os.path.getsize(new_path)
            saved = size_before - size_after
            pct = (saved / size_before) * 100
            print(f"OK {fname} -> {new_fname} | {size_before//1024}KB -> {size_after//1024}KB (-{pct:.1f}%)")
            renamed.append((fname, new_fname))
            results.append((size_before, size_after))
        else:
            # PNG transparent → optimiser + redimensionner si trop large
            if w > MAX_BG[0]:
                ratio = MAX_BG[0] / w
                img = img.resize((MAX_BG[0], int(h * ratio)), Image.LANCZOS)
            tmp = fpath + '.tmp'
            img.save(tmp, 'PNG', optimize=True)
            size_after = os.path.getsize(tmp)
            if size_after < size_before:
                shutil.move(tmp, fpath)
            else:
                os.remove(tmp)
                size_after = size_before
            pct = ((size_before - size_after) / size_before) * 100
            print(f"OK {fname} (transparent) | {size_before//1024}KB -> {size_after//1024}KB (-{pct:.1f}%)")
            results.append((size_before, size_after))
    except Exception as e:
        print(f"ERR {fname}: {e}")

total_before = sum(r[0] for r in results)
total_after = sum(r[1] for r in results)
saved_total = total_before - total_after
print(f"\nTotal : {total_before//1024}KB -> {total_after//1024}KB (-{(saved_total/total_before)*100:.1f}%)")

if renamed:
    print("\nFichiers convertis en JPEG (require() a mettre a jour) :")
    for old, new in renamed:
        print(f"  {old} → {new}")
