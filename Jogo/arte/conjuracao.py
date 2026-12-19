"""Generate wind-ups with attack effects rendered separately by gameplay."""
import sys
from pathlib import Path
from PIL import Image
base=Path(__file__).resolve().parent
sys.path.insert(0,str(base.parents[1]/'Chefes'))
from gerar import sprite
for stage,boss in enumerate((1,0,2)):
    sheet=Image.new('RGBA',(192*6,192*4))
    for t in range(24):
        sheet.paste(sprite(boss,t,True,projectiles=False),(192*(t%6),192*(t//6)))
    sheet.save(base/f'preparo{stage}.png')
