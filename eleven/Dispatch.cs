using System;
using System.IO;
using System.Text;
using System.Diagnostics;
using System.Threading.Tasks;
using System.Linq;
using System.Windows.Forms;
using System.Text.RegularExpressions;
using Microsoft.Web.WebView2.Core;

internal sealed partial class Dispatch : IDisposable {
    readonly string root;
    readonly CoreWebView2 web;
    volatile bool cancelled;
    Process child;
    string busy;
    bool closed;
    public Dispatch(string path, CoreWebView2 view){root=path;web=view;}
    internal static string Locate(){
        string apps=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),"WindowsApps");
        try{
            foreach(string package in Directory.GetDirectories(apps,"OpenAI.Codex_*_x64__2p2nqsd0c76g0").OrderByDescending(p=>Directory.GetLastWriteTimeUtc(p))){
                string exe=Path.Combine(package,@"app\resources\codex.exe");
                if(File.Exists(exe))return exe;
            }
        }catch(UnauthorizedAccessException){}
        // Some Windows profiles can run the registered package but cannot enumerate WindowsApps.
        var ps=new ProcessStartInfo(Path.Combine(Environment.SystemDirectory,@"WindowsPowerShell\v1.0\powershell.exe"),
            "-NoProfile -NonInteractive -Command \"[Console]::OutputEncoding=[Text.Encoding]::UTF8; (Get-AppxPackage -Name OpenAI.Codex | Select-Object -First 1).InstallLocation\"");
        ps.CreateNoWindow=true;ps.UseShellExecute=false;ps.RedirectStandardOutput=true;ps.StandardOutputEncoding=Encoding.UTF8;
        using(var p=Process.Start(ps)){
            if(!p.WaitForExit(12000)){p.Kill();throw new IOException("无法定位 Codex 桌面版。");}
            string package=p.StandardOutput.ReadToEnd().Trim().TrimStart('\uFEFF');
            string exe=Path.Combine(package,@"app\resources\codex.exe");
            if(Path.IsPathRooted(package)&&Regex.IsMatch(Path.GetFileName(package),@"^OpenAI\.Codex_[0-9.]+_x64__2p2nqsd0c76g0$")&&File.Exists(exe))return exe;
        }
        throw new IOException("未找到 Codex 桌面版，仍可复制任务到已有会话。");
    }
    public static string Arguments(bool search){
        return "exec --ephemeral --skip-git-repo-check --sandbox read-only --no-subagents --no-read-memories --ignore-user-config --disable shell_tool --disable browser_use --web-search "+
            (search?"live":"disabled")+" --color never --output-schema schema.json --output-last-message result.json -";
    }
    string Run(string request,bool search){
        string dir=Path.Combine(root,"Dispatch",Guid.NewGuid().ToString("N"));
        string schema=Path.Combine(dir,"schema.json"),result=Path.Combine(dir,"result.json");
        Directory.CreateDirectory(dir);
        try{
            string exe=Locate();
#if TEST
            File.WriteAllText(Path.Combine(root,"cli-location.txt"),exe);
            exe=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"Fixture.exe");
            if(!File.Exists(exe))throw new IOException("缺少测试程序");
#endif
            using(var stream=typeof(Dispatch).Assembly.GetManifestResourceStream("schema.json"))
            using(var file=File.Create(schema))stream.CopyTo(file);
            var info=new ProcessStartInfo(exe,Arguments(search)){
                WorkingDirectory=dir,UseShellExecute=false,CreateNoWindow=true,RedirectStandardInput=true,
                RedirectStandardOutput=true,RedirectStandardError=true,StandardErrorEncoding=Encoding.UTF8};
            using(var proc=new Process{StartInfo=info}){
                if(cancelled)throw new IOException("已停止本次采集。");
                proc.Start();child=proc;
                try{
                    proc.BeginOutputReadLine();
                    var error=proc.StandardError.ReadToEndAsync();
                    byte[] bytes=new UTF8Encoding(false).GetBytes(request+"\n");
                    proc.StandardInput.BaseStream.Write(bytes,0,bytes.Length);proc.StandardInput.BaseStream.Close();
                    if(cancelled)throw new IOException("已停止本次采集。");
                    if(!proc.WaitForExit(300000))throw new IOException("等待超过 5 分钟，已停止。可重试或复制到会话。");
                    if(cancelled)throw new IOException("已停止本次采集。");
                    if(proc.ExitCode!=0){
                        string s=error.Result.ToLowerInvariant();
                        if(s.Contains("401")||s.Contains("not logged")||s.Contains("codex login"))throw new IOException("Codex 需要登录，请在 Codex 完成登录后重试。");
                        if(s.Contains("429")||s.Contains("usage limit"))throw new IOException("Codex 当前达到用量限制，请稍后再试。");
                        if(s.Contains("untrusted")||s.Contains("not trusted"))throw new IOException("Codex 未信任执行环境，请改用已有会话。");
                        throw new IOException("Codex 退出码 "+proc.ExitCode+"。请检查网络、登录与本机 CLI 版本，或复制到会话。");
                    }
                    if(!File.Exists(result)||new FileInfo(result).Length>512000)throw new IOException("未收到有效结果或结果过大，请缩小范围。");
                    return File.ReadAllText(result,Encoding.UTF8);
                }finally{child=null;try{if(!proc.HasExited)proc.Kill();}catch{}}
            }
        }finally{
            try{File.Delete(result);File.Delete(schema);Directory.Delete(dir,false);}catch{}
        }
    }
    public void Stop(){cancelled=true;var p=child;try{if(p!=null&&!p.HasExited)p.Kill();}catch{}}
    public void Dispose(){closed=true;Stop();}
    public async void Receive(string message){
        string[] fields=message.Split(new char[]{'\n'},4);
        if(fields.Length<2||!Regex.IsMatch(fields[1],"^[0-9a-f]{32}$"))return;
        string key=fields[1];
        if(fields[0]=="cxstop"){if(key==busy)Stop();return;}
        bool browser=fields.Length==4&&(fields[2]=="douyin"||fields[2]=="xhs");
        if(fields.Length!=4||fields[3].Length>65000||!(browser||fields[2]=="web"||fields[2]=="data"))return;
        if(busy!=null){web.PostWebMessageAsString("cx\n"+key+"\nerror\n另一项采集正在执行。");return;}
        busy=key;cancelled=false;
        string answer;
        try{answer="ok\n"+await Task.Run(()=>browser?Collect(fields[2],fields[3]):Run(fields[3],fields[2]=="web"));}
        catch(Exception e){answer="error\n"+(cancelled?"已停止本次采集。":e is IOException?e.Message:browser?"ego-browser 启动失败，请检查本机安装。":"无法启动 Codex，请检查应用安装或使用会话接力。");}
        busy=null;
        if(!closed)web.PostWebMessageAsString("cx\n"+key+"\n"+answer);
    }
}
