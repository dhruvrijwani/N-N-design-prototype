import sys, glob
from PIL import Image
src, out, title = sys.argv[1], sys.argv[2], sys.argv[3]
ims = [Image.open(f).convert('RGB') for f in sorted(glob.glob(src + '/*.png'))]
ims[0].save(out, save_all=True, append_images=ims[1:], resolution=144, quality=86, title=title, author='Nurture & Next design prototype')
print(out, len(ims), 'pages')
