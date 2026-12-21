param()
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies @([System.Drawing.Bitmap].Assembly.Location, [System.Drawing.Rectangle].Assembly.Location, [System.Runtime.InteropServices.Marshal].Assembly.Location, [System.Runtime.InteropServices.RuntimeInformation].Assembly.Location, [System.Object].Assembly.Location, [System.Reflection.Assembly]::Load("System.Private.Windows.GdiPlus").Location, [System.Reflection.Assembly]::Load("System.Private.Windows.Core").Location) -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;
public static class LogoPaleta {
  static double Peso(double h) {
    if(h<75 || h>200) return 0;
    if(h<95) return (h-75)/20;
    if(h>175) return (200-h)/25;
    return 1;
  }
  static void Cor(double h,double s,double v,out double r,out double g,out double b) {
    double c=v*s, x=c*(1-Math.Abs((h/60)%2-1)), m=v-c;
    if(h<60){r=c;g=x;b=0;} else if(h<120){r=x;g=c;b=0;}
    else if(h<180){r=0;g=c;b=x;} else if(h<240){r=0;g=x;b=c;}
    else if(h<300){r=x;g=0;b=c;} else{r=c;g=0;b=x;}
    r=(r+m)*255;g=(g+m)*255;b=(b+m)*255;
  }
  public static void Gerar(string entrada,string saida,double matiz) {
    using(var origem=new Bitmap(entrada))
    using(var destino=new Bitmap(origem.Width,origem.Height,PixelFormat.Format32bppArgb)) {
      var rect=new Rectangle(0,0,origem.Width,origem.Height);
      var dados=origem.LockBits(rect,ImageLockMode.ReadOnly,PixelFormat.Format32bppArgb);
      var alvo=destino.LockBits(rect,ImageLockMode.WriteOnly,PixelFormat.Format32bppArgb);
      int stride=dados.Stride;
      if(stride<=0 || alvo.Stride!=stride) throw new Exception("Formato de imagem inesperado.");
      byte[] bytes=new byte[stride*origem.Height];
      Marshal.Copy(dados.Scan0,bytes,0,bytes.Length);
      origem.UnlockBits(dados);
      for(int i=0;i<bytes.Length;i+=4) {
        if(bytes[i+3]==0) continue;
        double b=bytes[i]/255.0,g=bytes[i+1]/255.0,r=bytes[i+2]/255.0;
        double max=Math.Max(r,Math.Max(g,b)),min=Math.Min(r,Math.Min(g,b)),d=max-min;
        if(d<0.035 || max<0.035) continue;
        double h=max==r?60*(((g-b)/d)%6):max==g?60*((b-r)/d+2):60*((r-g)/d+4);
        if(h<0)h+=360;
        double w=Peso(h)*Math.Min(1,Math.Max(0,(d/max-0.12)/0.22));
        if(w<=0)continue;
        double nr,ng,nb; Cor(matiz,Math.Min(d/max,0.88),max,out nr,out ng,out nb);
        bytes[i]=(byte)Math.Round(bytes[i]*(1-w)+nb*w);
        bytes[i+1]=(byte)Math.Round(bytes[i+1]*(1-w)+ng*w);
        bytes[i+2]=(byte)Math.Round(bytes[i+2]*(1-w)+nr*w);
      }
      Marshal.Copy(bytes,0,alvo.Scan0,bytes.Length);
      destino.UnlockBits(alvo);
      destino.Save(saida,ImageFormat.Png);
    }
  }
}
'@
$raiz=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$origem=Join-Path $raiz 'logo-harcanjo.png'
[LogoPaleta]::Gerar($origem,(Join-Path $raiz 'logo-harcanjo-jade.png'),180)
[LogoPaleta]::Gerar($origem,(Join-Path $raiz 'logo-harcanjo-dourado.png'),40)
