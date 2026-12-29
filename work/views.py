import bpy,pathlib,sys
for arg in sys.argv[sys.argv.index('--')+1:]:
 for f in pathlib.Path('.').glob(arg):
  if f.is_file():
   i=bpy.data.images.load(str(f.absolute()));w,h=i.size
   if f.stem=='exterior_2024':
    import numpy as np
    a=np.empty(w*h*4,'f');i.pixels.foreach_get(a);a=a.reshape(h,w,4)[h-3270:h-2200,850:3950].copy()
    i.scale(3100,1070);i.pixels.foreach_set(a.ravel());w,h=i.size
   u=min(1600 if 'exterior' in f.name else 850,w)
   i.scale(u,int(h*u/w));i.file_format='JPEG';i.filepath_raw=str(pathlib.Path('work',f.stem+'-study.jpg').absolute());i.save()
