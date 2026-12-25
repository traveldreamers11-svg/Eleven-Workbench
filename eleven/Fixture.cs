using System;
using System.IO;
using System.Text;
using System.Text.RegularExpressions;
class Fixture {
 static int Main(string[] args){
  string input=new StreamReader(Console.OpenStandardInput(),Encoding.UTF8).ReadToEnd();
  string run=Regex.Match(input,"\"run\":\"([0-9a-f]{32})\"").Groups[1].Value;
  if(!File.Exists("schema.json")||run==""||!input.Contains("采集任务")||!String.Join(" ",args).Contains("--sandbox read-only"))return 5;
  if(input.Contains("模拟延时"))System.Threading.Thread.Sleep(10000);
  if(input.Contains("模拟失败"))return 8;
  string item="{\"title\":\"独立示例\",\"source\":\"https://example.com/post1\",\"note\":\"模拟结果，仅用于回归测试。\"}";
  File.WriteAllText("result.json","{\"run\":\""+run+"\",\"status\":\"ok\",\"summary\":\"模拟回传\",\"items\":["+item+","+item+"]}",new UTF8Encoding(false));return 0;
 }
}
