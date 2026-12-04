"""Validate the PNG headers and package exports; does not edit image pixels."""
import json,struct,pathlib,hashlib,zipfile
root=pathlib.Path(__file__).resolve().parents[2]
paths=sorted(root.glob('press/google-play/es-ES/*.png'))
exports=json.loads((root/'_dev/marketing/exports.json').read_text())
titles={pathlib.Path(item['file']).name:item['title'] for item in exports['manifest']}
assert len(paths)==7
assert set(titles)=={p.name for p in paths}
files=[]
for p in paths:
    data=p.read_bytes()
    assert data[:8]==b'\x89PNG\r\n\x1a\n'
    width,height,depth,colour=struct.unpack('>IIBB',data[16:26])
    assert (width,height,depth,colour)==(1080,1920,8,2),p
    assert len(data)<8*1024*1024,p
    files.append({'file':str(p.relative_to(root/'press')),'title':titles[p.name],'width':width,'height':height,'format':'PNG RGB 24-bit sin transparencia','bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()})
capture=json.loads((root/'_dev/marketing/captures.json').read_text())
assert capture['gameVersion']==exports['gameVersion'] and capture['date']==exports['date']
manifest={'game':'Hemiciclo','gameVersion':capture['gameVersion'],'language':'es-ES','date':capture['date'],'scope':'Pantallas reales del juego con progreso local de demostración y diseño promocional exterior. Sin datos de cuentas reales.','files':files}
(root/'press/capturas-es.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
notes='HEMICICLO · CAPTURAS PARA GOOGLE PLAY\n\nEspañol · 1080 × 1920 · PNG RGB de 24 bits.\nCapturas de la interfaz real con un perfil local de demostración.\nJuego: https://hemicycle.online/\n\nOrden sugerido\n'
notes+=''.join(f'{index}. {item["title"]}\n' for index,item in enumerate(files,1))
with zipfile.ZipFile(root/'press/hemiciclo-capturas-es.zip','w',zipfile.ZIP_DEFLATED) as z:
    for p in paths:z.write(p,p.name)
    z.writestr('LEEME.txt',notes)
    z.write(root/'press/capturas-es.json','capturas-es.json')
with zipfile.ZipFile(root/'press/hemiciclo-capturas-es.zip') as z:
    assert z.testzip() is None
    assert len(z.namelist())==9
print('PASS: seven RGB PNGs, 1080×1920, no alpha, each below 8 MiB; ZIP verified.')
