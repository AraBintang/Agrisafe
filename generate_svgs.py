"""
Generates crisp vector SVG assets matching the AgriSafe AR mockups.
"""
import os

images_dir = "C:/Users/Admin/.gemini/antigravity/scratch/Agrisafe/assets/images"
os.makedirs(images_dir, exist_ok=True)

# 1. Hero Field with Farmer (Screen 1: Beranda)
hero_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 220" width="100%" height="100%">
  <defs>
    <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#bbf2c8"/>
      <stop offset="60%" stop-color="#e8f8ec"/>
      <stop offset="100%" stop-color="#ffffff"/>
    </linearGradient>
    <linearGradient id="hillGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#48a855"/>
      <stop offset="100%" stop-color="#2c7a36"/>
    </linearGradient>
    <linearGradient id="hillGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#69c476"/>
      <stop offset="100%" stop-color="#3d8e48"/>
    </linearGradient>
    <linearGradient id="suitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffd54f"/>
      <stop offset="100%" stop-color="#fbc02d"/>
    </linearGradient>
  </defs>
  
  <!-- Sky -->
  <rect width="400" height="220" fill="url(#skyGrad)" rx="16"/>
  
  <!-- Clouds -->
  <path d="M40 50 Q60 30 80 50 Q100 35 120 50 Q130 65 110 70 Q90 75 70 70 Q50 75 40 50 Z" fill="#ffffff" opacity="0.8"/>
  <path d="M280 40 Q300 25 320 40 Q340 30 355 45 Q360 60 340 65 Q310 68 290 60 Q270 60 280 40 Z" fill="#ffffff" opacity="0.7"/>

  <!-- Far Hills -->
  <path d="M0 130 Q100 80 220 120 T400 110 L400 220 L0 220 Z" fill="url(#hillGrad1)" opacity="0.6"/>
  <!-- Near Hills / Tea terrace lines -->
  <path d="M-20 150 Q120 110 250 145 T420 135 L420 220 L-20 220 Z" fill="url(#hillGrad2)"/>
  
  <!-- Crop contour stripes -->
  <path d="M0 180 Q140 140 400 170" stroke="#31753c" stroke-width="3" fill="none" opacity="0.4"/>
  <path d="M0 195 Q140 160 400 188" stroke="#31753c" stroke-width="4" fill="none" opacity="0.4"/>
  <path d="M0 210 Q140 180 400 205" stroke="#22592b" stroke-width="4" fill="none" opacity="0.5"/>

  <!-- Farmer character in Yellow APD with blue sprayer -->
  <g transform="translate(65, 85) scale(0.68)">
    <!-- Blue Tank on Back -->
    <rect x="-32" y="38" width="22" height="42" rx="4" fill="#0288d1"/>
    <rect x="-28" y="32" width="14" height="6" rx="2" fill="#d32f2f"/>
    <!-- Tank straps -->
    <path d="M-10 44 L0 52 L-10 76" stroke="#263238" stroke-width="3" fill="none"/>
    
    <!-- Boots -->
    <path d="M-12 145 L-12 165 L-22 165 L-22 155 Z" fill="#212121"/>
    <path d="M12 145 L12 165 L22 165 L22 155 Z" fill="#212121"/>
    <!-- Yellow Hazmat Suit / Pants -->
    <rect x="-18" y="105" width="16" height="45" rx="4" fill="url(#suitGrad)"/>
    <rect x="2" y="105" width="16" height="45" rx="4" fill="url(#suitGrad)"/>
    <!-- Jacket / Torso -->
    <rect x="-24" y="38" width="48" height="72" rx="8" fill="url(#suitGrad)"/>
    <line x1="0" y1="38" x2="0" y2="110" stroke="#e0a800" stroke-width="2"/>
    
    <!-- Yellow Hood & Head -->
    <circle cx="0" cy="18" r="22" fill="url(#suitGrad)"/>
    <!-- Face shield / Mask -->
    <rect x="2" y="8" width="18" height="12" rx="3" fill="#37474f"/>
    <circle cx="10" cy="24" r="7" fill="#eceff1"/>
    
    <!-- Arms -->
    <!-- Left arm holding lance -->
    <path d="M18 48 Q35 70 30 88" stroke="url(#suitGrad)" stroke-width="12" stroke-linecap="round" fill="none"/>
    <!-- Blue nitrile glove -->
    <circle cx="30" cy="92" r="7" fill="#1565c0"/>
    
    <!-- Sprayer Lance -->
    <line x1="28" y1="92" x2="75" y2="108" stroke="#455a64" stroke-width="3.5" stroke-linecap="round"/>
    <!-- Nozzle cone -->
    <path d="M75 108 L95 95 L95 120 Z" fill="#81c784" opacity="0.6"/>
    <!-- Droplets -->
    <circle cx="102" cy="100" r="2.5" fill="#a5d6a7" opacity="0.8"/>
    <circle cx="110" cy="112" r="3" fill="#a5d6a7" opacity="0.7"/>
    <circle cx="118" cy="104" r="2" fill="#a5d6a7" opacity="0.6"/>
    <circle cx="125" cy="118" r="2.5" fill="#a5d6a7" opacity="0.5"/>
  </g>
</svg>'''

# 2. Pesticide Bottles & Warning Sign (Screen 2: Materi Edukasi)
pesticide_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="100%" height="100%">
  <defs>
    <linearGradient id="bgMateri" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f1f8e9"/>
      <stop offset="100%" stop-color="#dcedc8"/>
    </linearGradient>
  </defs>
  <rect width="320" height="200" rx="16" fill="url(#bgMateri)"/>
  
  <!-- Decorative Leaves in background -->
  <path d="M40 180 Q70 120 120 130 Q100 170 40 180 Z" fill="#81c784" opacity="0.3"/>
  <path d="M280 170 Q240 110 190 125 Q210 165 280 170 Z" fill="#81c784" opacity="0.3"/>

  <!-- Bottle 1 (White / Blue cap) -->
  <g transform="translate(65, 35)">
    <!-- Cap -->
    <rect x="25" y="0" width="22" height="18" rx="3" fill="#ff7043"/>
    <rect x="22" y="16" width="28" height="6" rx="2" fill="#d84315"/>
    <!-- Neck -->
    <path d="M22 22 L14 42 L58 42 L50 22 Z" fill="#ffffff" stroke="#cfd8dc" stroke-width="1.5"/>
    <!-- Body -->
    <rect x="10" y="42" width="52" height="88" rx="8" fill="#ffffff" stroke="#cfd8dc" stroke-width="1.5"/>
    <!-- Label -->
    <rect x="14" y="58" width="44" height="52" rx="4" fill="#e3f2fd"/>
    <rect x="20" y="66" width="32" height="6" rx="2" fill="#1976d2"/>
    <rect x="24" y="78" width="24" height="4" rx="1" fill="#90caf9"/>
    <!-- Hazard skull symbol mini -->
    <circle cx="36" cy="94" r="6" fill="#d32f2f"/>
    <text x="36" y="97" font-size="7" font-weight="bold" fill="#fff" text-anchor="middle">☠</text>
  </g>

  <!-- Bottle 2 (White / Green cap) -->
  <g transform="translate(130, 25)">
    <!-- Cap -->
    <rect x="28" y="0" width="24" height="20" rx="3" fill="#2e7d32"/>
    <rect x="25" y="18" width="30" height="6" rx="2" fill="#1b5e20"/>
    <!-- Neck -->
    <path d="M25 24 L12 46 L68 46 L55 24 Z" fill="#ffffff" stroke="#cfd8dc" stroke-width="1.5"/>
    <!-- Body -->
    <rect x="8" y="46" width="64" height="98" rx="8" fill="#ffffff" stroke="#cfd8dc" stroke-width="1.5"/>
    <!-- Label -->
    <rect x="13" y="65" width="54" height="58" rx="4" fill="#fff8e1"/>
    <rect x="19" y="74" width="42" height="8" rx="2" fill="#f57f17"/>
    <rect x="23" y="87" width="34" height="4" rx="1" fill="#ffe082"/>
    <!-- Hazard sign mini -->
    <polygon points="40,96 32,110 48,110" fill="#f57f17"/>
    <text x="40" y="108" font-size="8" font-weight="bold" fill="#000" text-anchor="middle">!</text>
  </g>

  <!-- Warning Sign (Yellow Triangle with exclamation mark) -->
  <g transform="translate(195, 65)">
    <polygon points="45,15 5,85 85,85" fill="#fbc02d" stroke="#e65100" stroke-width="4" stroke-linejoin="round"/>
    <polygon points="45,22 12,80 78,80" fill="#fff176"/>
    <!-- Exclamation Mark -->
    <rect x="42" y="38" width="6" height="22" rx="3" fill="#212121"/>
    <circle cx="45" cy="70" r="3.5" fill="#212121"/>
  </g>
</svg>'''

# 3. Farmer APD Anatomy Illustration (Screen 5: Panduan APD)
apd_farmer_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 360" width="100%" height="100%">
  <defs>
    <linearGradient id="suitGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff176"/>
      <stop offset="50%" stop-color="#fdd835"/>
      <stop offset="100%" stop-color="#fbc02d"/>
    </linearGradient>
  </defs>
  
  <!-- Shadow -->
  <ellipse cx="100" cy="345" rx="55" ry="10" fill="#000000" opacity="0.18"/>

  <!-- Sprayer Backpack Straps & Tank outline behind -->
  <rect x="62" y="110" width="76" height="85" rx="10" fill="#0288d1" opacity="0.9"/>
  <rect x="85" y="98" width="30" height="12" rx="3" fill="#d32f2f"/>

  <!-- Boots (Sepatu Boot) -->
  <g id="part-boots">
    <path d="M72 260 L72 325 L55 330 L55 342 L88 342 L88 260 Z" fill="#212121"/>
    <path d="M128 260 L128 325 L145 330 L145 342 L112 342 L112 260 Z" fill="#212121"/>
    <rect x="53" y="338" width="37" height="6" rx="2" fill="#ffca28"/>
    <rect x="110" y="338" width="37" height="6" rx="2" fill="#ffca28"/>
  </g>

  <!-- Legs & Pants (Pakaian Pelindung Bagian Bawah) -->
  <g id="part-pants">
    <path d="M68 185 L68 275 L92 275 L96 195 Z" fill="url(#suitGrad2)" stroke="#e0a800" stroke-width="1.5"/>
    <path d="M132 185 L132 275 L108 275 L104 195 Z" fill="url(#suitGrad2)" stroke="#e0a800" stroke-width="1.5"/>
  </g>

  <!-- Torso & Suit Jacket (Pakaian Pelindung K3) -->
  <g id="part-suit">
    <path d="M56 100 Q100 85 144 100 L136 195 Q100 200 64 195 Z" fill="url(#suitGrad2)" stroke="#e0a800" stroke-width="2"/>
    <!-- Storm Flap with Velcro -->
    <rect x="96" y="95" width="8" height="100" fill="#e0a800" opacity="0.7"/>
    <!-- Chest pocket / warning logo -->
    <circle cx="78" cy="125" r="7" fill="#4caf50"/>
    <text x="78" y="128" font-size="7" fill="#fff" font-weight="bold" text-anchor="middle">K3</text>
  </g>

  <!-- Arms & Nitrile Gloves (Sarung Tangan Nitril) -->
  <g id="part-arms-gloves">
    <!-- Left Arm -->
    <path d="M58 100 L40 160 L48 185 L60 185 L56 155 L68 105 Z" fill="url(#suitGrad2)"/>
    <!-- Left Glove -->
    <path d="M44 185 L42 215 L58 215 L58 185 Z" fill="#1565c0" stroke="#0d47a1" stroke-width="1.5"/>
    
    <!-- Right Arm -->
    <path d="M142 100 L160 160 L152 185 L140 185 L144 155 L132 105 Z" fill="url(#suitGrad2)"/>
    <!-- Right Glove -->
    <path d="M156 185 L158 215 L142 215 L142 185 Z" fill="#1565c0" stroke="#0d47a1" stroke-width="1.5"/>
  </g>

  <!-- Head, Hood, Goggles, Respirator -->
  <g id="part-head">
    <!-- Hood -->
    <circle cx="100" cy="58" r="34" fill="url(#suitGrad2)" stroke="#e0a800" stroke-width="1.5"/>
    <!-- Neck seal -->
    <rect x="85" y="85" width="30" height="18" rx="4" fill="url(#suitGrad2)"/>
  </g>

  <!-- Safety Goggles (Kacamata Pelindung) -->
  <g id="part-goggles">
    <!-- Strap -->
    <rect x="68" y="48" width="64" height="6" rx="2" fill="#37474f"/>
    <!-- Frame -->
    <rect x="76" y="44" width="48" height="20" rx="6" fill="#263238" stroke="#455a64" stroke-width="1.5"/>
    <!-- Dual lenses -->
    <rect x="80" y="48" width="18" height="12" rx="3" fill="#80deea" opacity="0.85"/>
    <rect x="102" y="48" width="18" height="12" rx="3" fill="#80deea" opacity="0.85"/>
    <line x1="83" y1="50" x2="93" y2="58" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>
    <line x1="105" y1="50" x2="115" y2="58" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>
  </g>

  <!-- Respirator / Masker Kimia -->
  <g id="part-respirator">
    <path d="M85 64 Q100 60 115 64 L118 84 Q100 90 82 84 Z" fill="#eceff1" stroke="#b0bec5" stroke-width="1.5"/>
    <!-- Twin Cartridge Filters -->
    <circle cx="83" cy="76" r="8" fill="#37474f" stroke="#78909c" stroke-width="1.5"/>
    <circle cx="117" cy="76" r="8" fill="#37474f" stroke="#78909c" stroke-width="1.5"/>
    <circle cx="83" cy="76" r="4" fill="#cfd8dc"/>
    <circle cx="117" cy="76" r="4" fill="#cfd8dc"/>
    <!-- Exhaust Valve -->
    <rect x="96" y="72" width="8" height="10" rx="2" fill="#90a4ae"/>
  </g>
</svg>'''

# 4. Golden Trophy (Screen 7: Hasil Evaluasi)
trophy_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="100%" height="100%">
  <defs>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff176"/>
      <stop offset="40%" stop-color="#fbc02d"/>
      <stop offset="100%" stop-color="#f57f17"/>
    </linearGradient>
  </defs>
  
  <!-- Sparkles -->
  <polygon points="30,30 33,20 36,30 46,33 36,36 33,46 30,36 20,33" fill="#ffe082"/>
  <polygon points="128,25 130,17 132,25 140,27 132,29 130,37 128,29 120,27" fill="#ffe082"/>
  <polygon points="135,80 137,74 139,80 145,82 139,84 137,90 135,84 129,82" fill="#ffe082"/>

  <!-- Trophy Cup -->
  <g transform="translate(10, 5)">
    <!-- Base -->
    <rect x="45" y="115" width="50" height="14" rx="4" fill="#5d4037"/>
    <rect x="40" y="125" width="60" height="12" rx="3" fill="#3e2723"/>
    
    <!-- Stem -->
    <path d="M62 90 L78 90 L74 115 L66 115 Z" fill="url(#goldGrad)"/>
    <ellipse cx="70" cy="115" rx="8" ry="3" fill="#f57f17"/>

    <!-- Handles -->
    <path d="M38 42 C18 42 16 75 42 80 L44 72 C28 68 28 50 42 48 Z" fill="url(#goldGrad)"/>
    <path d="M102 42 C122 42 124 75 98 80 L96 72 C112 68 112 50 98 48 Z" fill="url(#goldGrad)"/>

    <!-- Main Cup Body -->
    <path d="M38 35 Q70 30 102 35 L96 78 Q70 95 44 78 Z" fill="url(#goldGrad)" stroke="#f57f17" stroke-width="1.5"/>
    <!-- Rim -->
    <ellipse cx="70" cy="35" rx="32" ry="7" fill="#fff59d"/>
    <ellipse cx="70" cy="35" rx="27" ry="5" fill="#fbc02d"/>
    
    <!-- Star on Cup -->
    <polygon points="70,50 73,59 82,59 75,64 78,73 70,68 62,73 65,64 58,59 67,59" fill="#ffffff" opacity="0.95"/>
  </g>
</svg>'''

# 5. Plant Emblem (Screen 8: Profil)
leaf_svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">
  <defs>
    <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#66bb6a"/>
      <stop offset="100%" stop-color="#2e7d32"/>
    </linearGradient>
  </defs>
  <circle cx="50" cy="50" r="48" fill="#e8f5e9"/>
  <!-- Left Leaf -->
  <path d="M50 72 C35 72 20 60 22 40 C28 22 48 24 50 36 C52 24 72 22 78 40 C80 60 65 72 50 72 Z" fill="url(#leafGrad)"/>
  <!-- Center Sprout Stem -->
  <path d="M50 75 L50 40" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
  <!-- Side Vein -->
  <path d="M50 56 Q40 50 35 44" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
  <path d="M50 50 Q60 44 65 38" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
</svg>'''

with open(f"{images_dir}/hero_field.svg", "w", encoding="utf-8") as f:
    f.write(hero_svg)
with open(f"{images_dir}/pesticide_warning.svg", "w", encoding="utf-8") as f:
    f.write(pesticide_svg)
with open(f"{images_dir}/apd_farmer.svg", "w", encoding="utf-8") as f:
    f.write(apd_farmer_svg)
with open(f"{images_dir}/trophy.svg", "w", encoding="utf-8") as f:
    f.write(trophy_svg)
with open(f"{images_dir}/leaf_logo.svg", "w", encoding="utf-8") as f:
    f.write(leaf_svg)

print("All SVGs created successfully in assets/images!")
