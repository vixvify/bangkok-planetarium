# Extract shaped outlines for these inscriptions only. No font binaries are copied.
Add-Type -AssemblyName PresentationCore,WindowsBase
$labels = @('ท้องฟ้าจำลองกรุงเทพ','BANGKOK  PLANETARIUM','ทางเข้า  IN','EXIT','W  E','N  S','ทางออก  OUT','กล้องโทรทรรศน์','ระบบสุริยะ','กาแล็กซีทางช้างเผือก','อุกกาบาต','ท้องฟ้าจำลองกรุงเทพ','ชีวิตในอวกาศ','ทางออก')
$result=@()
foreach ($label in $labels) {
 $name=if ($label -match '[ก-๙]') {'Leelawadee UI'} else {'Arial'}
 $face=[Windows.Media.Typeface]::new([Windows.Media.FontFamily]::new($name),[Windows.FontStyles]::Normal,[Windows.FontWeights]::Bold,[Windows.FontStretches]::Normal)
 $t=[Windows.Media.FormattedText]::new($label,[Globalization.CultureInfo]::GetCultureInfo('th-TH'),[Windows.FlowDirection]::LeftToRight,$face,100.0,[Windows.Media.Brushes]::Black,1.0)
 $g=$t.BuildGeometry([Windows.Point]::new(0,0)).GetFlattenedPathGeometry(0.16,[Windows.Media.ToleranceType]::Absolute)
 $contours=@()
 foreach($figure in $g.Figures) {
  $pts=@($figure.StartPoint)
  foreach($seg in $figure.Segments){if($seg.Points){$pts+=$seg.Points}else{$pts+=$seg.Point}}
  $xy=@()
  foreach($pt in $pts){$xy+=@($pt.X,-$pt.Y)}
  $contours+=,$xy
 }
 $result+=,@{text=$label;paths=$contours}
}
ConvertTo-Json -InputObject $result -Depth 7 -Compress | Set-Content -Encoding utf8 "$PSScriptRoot/lettering.json"
