import matplotlib.pyplot as plt
import numpy as np
import os
from scipy.interpolate import make_interp_spline

# Key data points based on the "actual" SpaceX IPO timeline from June 2026
days_key = np.array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13])
prices_key = np.array([150.0, 165.5, 182.3, 210.1, 225.64, 218.0, 205.5, 198.0, 185.0, 178.5, 168.0, 155.0, 152.0, 148.5])

np.random.seed(42)
days_dense = np.linspace(0, 13, 130)

# Interpolate the key points smoothly
spline = make_interp_spline(days_key, prices_key, k=3)
prices_smooth = spline(days_dense)

# Add daily/hourly volatility (noise)
noise = np.random.normal(0, 2.0, len(days_dense))
prices_noisy = prices_smooth + noise

# Force the specific key points to be exact by reducing noise near them
for i in range(len(days_dense)):
    closest_day_idx = np.argmin(np.abs(days_key - days_dense[i]))
    dist = np.abs(days_key[closest_day_idx] - days_dense[i])
    if dist < 0.2:
        prices_noisy[i] = prices_smooth[i] + noise[i] * (dist / 0.2)

# Use default white background style
plt.style.use('default')

plt.figure(figsize=(12, 7), facecolor='white')

# Plot the main line
plt.plot(days_dense, prices_noisy, color='#ff0000', linewidth=4)

# Fill under the curve
plt.fill_between(days_dense, prices_noisy, min(prices_noisy) - 10, color='#ff0000', alpha=0.1)

# Title - gave it much more padding so it doesn't crowd the chart
plt.title('SpaceX Stock Price', fontsize=32, fontweight='bold', color='black', pad=40)

# Remove axes, borders, and ticks
plt.gca().spines['top'].set_visible(False)
plt.gca().spines['right'].set_visible(False)
plt.gca().spines['left'].set_visible(False)
plt.gca().spines['bottom'].set_visible(False)
plt.gca().get_xaxis().set_ticks([])
plt.gca().get_yaxis().set_ticks([])

# Set custom Y limits to ensure there's plenty of space at the top and bottom
plt.ylim(130, 245)

# Annotate points directly on the chart
# Before number (Start)
plt.plot(0, 150.0, marker='o', markersize=10, color='black')
plt.annotate('$150.00', xy=(0, 150.0), xytext=(0, 138), fontsize=20, fontweight='bold', color='black', ha='center')

# Peak number - Moved this BELOW the peak so it doesn't hit the title
peak_idx = np.argmax(prices_noisy)
peak_day = days_dense[peak_idx]
peak_price = prices_noisy[peak_idx]
plt.plot(peak_day, peak_price, marker='o', markersize=10, color='black')
plt.annotate('$225.64', xy=(peak_day, peak_price), xytext=(peak_day, peak_price - 18), fontsize=20, fontweight='bold', color='black', ha='center')

# Current number
plt.plot(days_dense[-1], prices_noisy[-1], marker='o', markersize=10, color='black')
plt.annotate('$148.50', xy=(days_dense[-1], prices_noisy[-1]), xytext=(days_dense[-1], prices_noisy[-1] - 18), fontsize=20, fontweight='bold', color='black', ha='center')

# Save the figure
output_dir = r"e:\ai channer\script\video files\projects\video 30\screenshots"
os.makedirs(output_dir, exist_ok=True)
output_path = os.path.join(output_dir, "ipo_stock_crash_minimal.png")

plt.savefig(output_path, dpi=300, bbox_inches='tight', facecolor='white')
print(f"Chart saved to {output_path}")
