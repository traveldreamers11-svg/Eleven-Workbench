using System;
using System.Diagnostics;
using System.IO;
using System.Text;
using System.Text.RegularExpressions;

internal sealed partial class Dispatch {
    string Ego(string dir,string args,int ms){
        string exe=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile),@".local\share\ego\active_version_dir\ego-browser.exe");
        if(!File.Exists(exe))throw new IOException("未找到 ego-browser，请安装并启动 ego 浏览器。");
        var info=new ProcessStartInfo(exe,args){WorkingDirectory=dir,UseShellExecute=false,CreateNoWindow=true,
            RedirectStandardOutput=true,RedirectStandardError=true,StandardOutputEncoding=Encoding.UTF8,StandardErrorEncoding=Encoding.UTF8};
        using(var p=new Process{StartInfo=info}){
            if(cancelled)throw new IOException("已停止。");
            p.Start();child=p;
            try{
                var output=p.StandardOutput.ReadToEndAsync();
                // ego-browser nodejs can route console.log to stderr even on a successful run.
                var messages=p.StandardError.ReadToEndAsync();
                if(cancelled||!p.WaitForExit(ms))throw new IOException("浏览器等待超时，请检查 ego 窗口后再继续。");
                if(cancelled||p.ExitCode!=0)throw new IOException("ego-browser 未能完成操作，请检查登录和浏览器控制状态。");
                return output.Result+"\n"+messages.Result;
            }finally{child=null;try{if(!p.HasExited)p.Kill();}catch{}}
        }
    }
    string Round(string dir,string file,string code){
        var path=Path.Combine(dir,file);
        File.WriteAllText(path,code,new UTF8Encoding(false));
        string url=new Uri(path).AbsoluteUri.Replace("'","%27");
        return Ego(dir,"nodejs -e \"await import('"+url+"')\"",90000);
    }
    string Collect(string platform,string request){
        if(!Regex.IsMatch(request,@"\A[0-9a-f]{32}:(?:[1-9]|1[0-9]|20):[01]\z"))throw new IOException("收藏任务参数无效。");
        string[] f=request.Split(':');
#if TEST
        if(f[1]=="17"&&f[2]=="0")return "{\"status\":\"login\"}";
        string source=platform=="douyin"?"https://www.douyin.com/video/123456789":"https://www.xiaohongshu.com/explore/abcdefabcd01234567890123";
        return "{\"status\":\"ok\",\"items\":[{\"source\":\""+source+"\",\"title\":\"测试收藏\",\"note\":\"离线样例\"}]}";
#else
        string dir=Path.Combine(root,"Dispatch",Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(dir);
        try{
            if(!Ego(dir,"skill",12000).Contains("[ego-browser:skill] end of guide"))throw new IOException("请检查 ego-browser 版本。");
            string script;
            using(var reader=new StreamReader(typeof(Dispatch).Assembly.GetManifestResourceStream("collector.mjs")))script=reader.ReadToEnd();
            string name="Eleven "+platform+" "+f[0];
            string config="const job={marker:'ELEVEN-"+f[0]+":',name:'"+name+"',platform:'"+platform+"',limit:"+f[1]+",resume:"+f[2]+"};\n";
            string text=Round(dir,"read.mjs",config+script);
            var result=Regex.Match(text,@"(?m)^ELEVEN-"+f[0]+@":(\{[^\r\n]{1,180000}\})\r?$");
            if(!result.Success)throw new IOException("未收到采集结果，请检查 ego 浏览器。");
            string json=result.Groups[1].Value;
            if(json.StartsWith("{\"status\":\"ok\"")){
                try{Round(dir,"finish.mjs",config+"const t=await useTaskSpace(job.name);await t.finish({keep:[]})");}
                catch(IOException){return json.Substring(0,json.Length-1)+",\"cleanup\":false}";}
            }
            return json;
        }finally{
            try{File.Delete(Path.Combine(dir,"read.mjs"));File.Delete(Path.Combine(dir,"finish.mjs"));Directory.Delete(dir,false);}catch{}
        }
#endif
    }
}
