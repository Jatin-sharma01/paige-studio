from PIL import Image

im = Image.open("projects/east_india_company/scratch/va_treader_grain.jpg")
print("Original size:", im.size)
# The color bar is on the left and right borders
# Let's inspect where the drawing sheet is:
# In im: width is 1066 or 1666? Let's check
im_full = Image.open("projects/east_india_company/scratch/va_treader_grain.jpg")
print("im_full size:", im_full.size)
