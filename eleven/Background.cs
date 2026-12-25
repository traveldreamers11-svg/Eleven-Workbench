using System;
using System.Windows.Forms;
using System.Threading;
using Microsoft.Web.WebView2.Core;
using Microsoft.Win32;

internal sealed class Background:IDisposable {
    readonly Form window;
    readonly EventWaitHandle wake;
    readonly NotifyIcon icon = new NotifyIcon();
    readonly ContextMenuStrip menu = new ContextMenuStrip();
    readonly System.Windows.Forms.Timer clock = new System.Windows.Forms.Timer { Interval=1000 };
    CoreWebView2 web;
    bool keep;
#if !TEST
    bool exiting;
#endif
    int tick;
    const string reg=@"Software\Microsoft\Windows\CurrentVersion\Run",key="ElevenDesk";
    string command {get{return "\""+Application.ExecutablePath+"\" --background";}}
    bool Startup(){
#if TEST
        return false;
#else
        using(var k=Registry.CurrentUser.OpenSubKey(reg))return k!=null&&(string)k.GetValue(key)==command;
#endif
    }
    void Open(){
        window.Opacity=1; window.ShowInTaskbar=true;window.Show();
        if(window.WindowState==FormWindowState.Minimized)window.WindowState=FormWindowState.Maximized;
        window.Activate();
    }
    void Hide(){
        window.Hide();
        if(!icon.Visible)return;
        icon.ShowBalloonTip(2500,"Eleven·工作台","正在后台运行。双击托盘图标打开，右键可彻底退出。",ToolTipIcon.Info);
    }
    public Background(Form win,string name){
        window=win;
        wake=new EventWaitHandle(false,EventResetMode.AutoReset,name+".show");
        clock.Tick+=(s,a)=>{
            if(wake.WaitOne(0))Open();
            if(web!=null&&++tick%15==0)web.PostWebMessageAsString("auto:tick");
        };
#if !TEST
        window.Shown+=(s,a)=>{
            icon.Icon=window.Icon;icon.Text="Eleven·工作台";icon.ContextMenuStrip=menu;
            menu.Items.Add("打开工作台",null,(o,e)=>Open());
            menu.Items.Add("彻底退出并停止执行",null,(o,e)=>{exiting=true;window.Close();});
            icon.DoubleClick+=(o,e)=>Open();
            icon.BalloonTipClicked+=(o,e)=>Open();
            icon.Visible=true;
            if(Array.IndexOf(Environment.GetCommandLineArgs(),"--background")>=0)window.BeginInvoke(new Action(()=>window.Hide()));
        };
        window.FormClosing+=(s,a)=>{
            if(!exiting&&keep&&a.CloseReason==CloseReason.UserClosing){a.Cancel=true;Hide();}
        };
#endif
    }
    public void Connect(CoreWebView2 w){web=w;clock.Start();}
    public bool Receive(string msg){
        if(!msg.StartsWith("auto:"))return false;
        if(msg=="auto:hide")Hide();
        if(msg=="auto:attention"&&!window.Visible)icon.ShowBalloonTip(6000,"Eleven·工作台","采集需要处理，请查看自动执行中心。",ToolTipIcon.Warning);
        if(msg=="auto:keep"||msg=="auto:exit")keep=msg=="auto:keep";
        if(msg=="auto:init"||msg=="auto:on"||msg=="auto:off"){
            try{
#if !TEST
                if(msg!="auto:init")using(var k=Registry.CurrentUser.CreateSubKey(reg)){
                    if(msg=="auto:on")k.SetValue(key,command);
                    else if((string)k.GetValue(key)==command)k.DeleteValue(key,false);
                }
#endif
                web.PostWebMessageAsString(Startup()?"auto:enabled":"auto:disabled");
            }catch{web.PostWebMessageAsString("auto:registry-error");}
        }
        return true;
    }
    public void Dispose(){clock.Dispose();wake.Dispose();icon.Visible=false;icon.Dispose();menu.Dispose();}
}
