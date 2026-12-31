import java.awt.*;
import java.awt.geom.*;
import java.awt.image.*;
import javax.imageio.*;
import java.io.*;
class Icon {
 static void write(int size, String f)throws Exception{
  BufferedImage bi=new BufferedImage(size,size,BufferedImage.TYPE_INT_RGB);
  Graphics2D g=bi.createGraphics();
  g.setRenderingHint(RenderingHints.KEY_ANTIALIASING,RenderingHints.VALUE_ANTIALIAS_ON);
  g.scale(size/1024d,size/1024d);
  g.setPaint(new GradientPaint(815,0,new Color(0x204759),210,1024,new Color(0x07161f)));
  g.fillRect(0,0,1024,1024);
  // Original RAAH road mark, with the same contours as the in-game SVG.
  g.translate(155,226);g.scale(13,13);
  Path2D.Double mark=new Path2D.Double();
  mark.moveTo(0,40);mark.lineTo(20,5);mark.lineTo(27,5);mark.lineTo(8,40);mark.closePath();
  mark.moveTo(12,40);mark.lineTo(32,4);mark.lineTo(55,40);mark.lineTo(35,40);mark.lineTo(31,32);mark.lineTo(41,32);mark.lineTo(32,17);mark.lineTo(20,40);mark.closePath();
  g.setPaint(new GradientPaint(27,4,new Color(0xffdf80),28,40,new Color(0xff9c13)));g.fill(mark);
  g.dispose();File out=new File(f);out.getParentFile().mkdirs();ImageIO.write(bi,"png",out);
 }
 public static void main(String[] args)throws Exception{
  int i=0;for(String dpi:new String[]{"mdpi","hdpi","xhdpi","xxhdpi","xxxhdpi"})
    write(new int[]{48,72,96,144,192}[i++],"android/res/mipmap-"+dpi+"/ic_launcher.png");
  for(int size:new int[]{180,192,512,1024})write(size,"out/icon-"+size+".png");
 }
}
