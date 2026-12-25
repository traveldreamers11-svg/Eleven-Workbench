using System;
using System.IO;
using System.Linq;
using System.Text;
using System.Reflection;
using System.Diagnostics;
using System.Threading;
using System.Windows.Forms;
using System.Drawing;
using System.Runtime.InteropServices;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[ComVisible(true), ClassInterface(ClassInterfaceType.AutoDual)]
public sealed class Ledger : IDisposable {
    const string lib="winsqlite3.dll";
    [DllImport(lib,CallingConvention=CallingConvention.Cdecl,CharSet=CharSet.Unicode)] static extern int sqlite3_open16(string path,out IntPtr db);
    [DllImport(lib,CallingConvention=CallingConvention.Cdecl,CharSet=CharSet.Unicode)] static extern int sqlite3_prepare16_v2(IntPtr db,string sql,int bytes,out IntPtr stmt,IntPtr tail);
    [DllImport(lib,CallingConvention=CallingConvention.Cdecl,CharSet=CharSet.Unicode)] static extern int sqlite3_bind_text16(IntPtr stmt,int index,string value,int size,IntPtr destructor);
    [DllImport(lib,CallingConvention=CallingConvention.Cdecl)] static extern int sqlite3_step(IntPtr stmt);
    [DllImport(lib,CallingConvention=CallingConvention.Cdecl)] static extern int sqlite3_finalize(IntPtr stmt);
    [DllImport(lib,CallingConvention=CallingConvention.Cdecl)] static extern int sqlite3_close(IntPtr db);
    [DllImport(lib,CallingConvention=CallingConvention.Cdecl)] static extern IntPtr sqlite3_column_text16(IntPtr stmt,int index);
    [DllImport(lib,CallingConvention=CallingConvention.Cdecl)] static extern IntPtr sqlite3_errmsg16(IntPtr db);
    IntPtr db;
    string root;
    string query(string sql,params string[] values) {
        IntPtr st;
        if(sqlite3_prepare16_v2(db,sql,-1,out st,IntPtr.Zero)!=0) throw fault();
        try {
            for(int i=0;i<values.Length;i++)
                if(sqlite3_bind_text16(st,i+1,values[i],-1,new IntPtr(-1))!=0)throw fault();
            int result=sqlite3_step(st);
            if(result==100)return Marshal.PtrToStringUni(sqlite3_column_text16(st,0))??"";
            if(result!=101)throw fault();
            return "";
        }finally{sqlite3_finalize(st);}
    }
    Exception fault(){return new IOException(Marshal.PtrToStringUni(sqlite3_errmsg16(db)));}
    internal Ledger(string path){
        root=path;
        Directory.CreateDirectory(Path.Combine(root,"Backups"));
        if(sqlite3_open16(Path.Combine(root,"Eleven.sqlite3"),out db)!=0)throw fault();
        query("PRAGMA busy_timeout=3000");
        query("PRAGMA synchronous=FULL");
        query("CREATE TABLE IF NOT EXISTS revision(id INTEGER PRIMARY KEY AUTOINCREMENT,space TEXT NOT NULL,stamp TEXT NOT NULL,body TEXT NOT NULL)");
        query("CREATE INDEX IF NOT EXISTS byspace ON revision(space,id DESC)");
        query("CREATE TABLE IF NOT EXISTS preference(k TEXT PRIMARY KEY,v TEXT NOT NULL)");
        if(query("PRAGMA quick_check")!="ok")throw new IOException("数据库检查未通过，请保留原文件并检查备份。");
    }
    bool data(string key){return key=="demo"||key=="mine";}
    public string Read(string key) {
        return query(data(key)?"SELECT body FROM revision WHERE space=? ORDER BY id DESC LIMIT 1":"SELECT v FROM preference WHERE k=?",key);
    }
    public string PathInfo(){return root;}
    public string History(string space){
        return query("SELECT group_concat(item,'|') FROM (SELECT id||':'||stamp AS item FROM revision WHERE space=? ORDER BY id DESC LIMIT 25)",space);
    }
    public string Previous(string space,string id){
        return query("SELECT body FROM revision WHERE space=? AND id=?",space,id);
    }
    public bool Write(string key,string prior,string body){
        if(!data(key)){if(key!="space"&&key!="skin"&&key!="automation")return false;query("INSERT OR REPLACE INTO preference VALUES (?,?)",key,body);return true;}
        query("BEGIN IMMEDIATE");
        try{
            string old=Read(key);
            if(old!=prior){query("ROLLBACK");return false;}
            if(old.Length>0){
                string dir=Path.Combine(root,"Backups");
                string path=Path.Combine(dir,key+"-"+DateTime.Now.ToString("yyyy-MM-dd")+".json");
                if(!File.Exists(path)){
                    string tmp=path+"."+Guid.NewGuid()+".tmp";
                    File.WriteAllText(tmp,old,new UTF8Encoding(false));File.Move(tmp,path);
                    foreach(string f in Directory.GetFiles(dir,key+"-????-??-??.json").OrderByDescending(s=>s).Skip(14)) File.Delete(f);
                }
            }
            query("INSERT INTO revision(space,stamp,body) VALUES(?,?,?)",key,DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss"),body);
            query("DELETE FROM revision WHERE space=? AND id NOT IN(SELECT id FROM revision WHERE space=? ORDER BY id DESC LIMIT 25)",key,key);
            query("COMMIT");return true;
        }catch{query("ROLLBACK");throw;}
    }
    [ComVisible(false)] public void Dispose(){if(db!=IntPtr.Zero){sqlite3_close(db);db=IntPtr.Zero;}}
}

static class Desktop {
    [DllImport("user32.dll")]static extern bool SetProcessDpiAwarenessContext(IntPtr value);
    [STAThread] static void Main(){
        try{SetProcessDpiAwarenessContext(new IntPtr(-4));}catch{}
        Application.EnableVisualStyles();
        string root=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"ElevenDesk");
        string name="ElevenDesk.Local.Workbench.V2";
#if TEST
        root=Path.Combine(Path.GetTempPath(),"ElevenVerify"+Environment.GetEnvironmentVariable("ELEVEN_TEST_ID"));
        name+=Environment.GetEnvironmentVariable("ELEVEN_TEST_ID");
#endif
        bool own;
        using(var gate=new Mutex(true,name,out own)){
            if(!own){try{using(var ev=EventWaitHandle.OpenExisting(name+".show"))ev.Set();return;}catch(WaitHandleCannotBeOpenedException){}MessageBox.Show("Eleven·工作台已经在运行，请切换到已打开的窗口。");return;}
            try{Run(root,name);}catch(Exception e){Failure(root,e);}
        }
    }
    static void Failure(string root,Exception e){
#if TEST
        File.WriteAllText(Path.Combine(root,"error.txt"),e.ToString());
#else
        MessageBox.Show("启动失败，请检查 WebView2 和本机数据目录。\n"+root+"\n"+e.Message,"Eleven·工作台");
#endif
    }
    static void Run(string root,string name){
        using(var store=new Ledger(root))
        using(var win=new Form())
        using(var view=new WebView2())
        using(var background=new Background(win,name)){
            win.Text="Eleven·工作台";
            win.Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            win.StartPosition=FormStartPosition.CenterScreen;
            win.ClientSize=new Size(1440,900);
            win.MinimumSize=new Size(900,620);
            win.BackColor=Color.FromArgb(235,233,226);
            view.Dock=DockStyle.Fill;
            view.DefaultBackgroundColor=win.BackColor;
            win.Controls.Add(view);
#if TEST
            win.Opacity=0;win.ShowInTaskbar=false;
            string[] size=(Environment.GetEnvironmentVariable("ELEVEN_TEST_SIZE")??"").Split('x');
            if(size.Length==2)win.ClientSize=new Size(int.Parse(size[0]),int.Parse(size[1]));
#else
            win.WindowState=FormWindowState.Maximized;
#endif
            win.Shown+=async (o,e)=>{
                try{
                    var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(root,"WebView"));
                    await view.EnsureCoreWebView2Async(env);
                    var web=view.CoreWebView2;
                    web.Settings.IsStatusBarEnabled=false;
                    web.Settings.AreBrowserAcceleratorKeysEnabled=false;
                    web.Settings.IsSwipeNavigationEnabled=false;
                    web.Settings.AreDevToolsEnabled=false;
                    web.Settings.AreDefaultContextMenusEnabled=false;
                    web.Settings.IsPasswordAutosaveEnabled=false;
                    web.Settings.IsGeneralAutofillEnabled=false;
                    web.Settings.IsZoomControlEnabled=true;
                    bool initial=true;
                    web.NavigationStarting+=(sender,a)=>{
                        if(a.Uri=="about:blank")return;
                        if(initial && a.Uri.StartsWith("data:text/html",StringComparison.OrdinalIgnoreCase)){initial=false;return;}
                        a.Cancel=true;
                    };
                    web.NewWindowRequested+=(sender,a)=>a.Handled=true;
                    web.AddHostObjectToScript("ledger",store);
                    var dispatcher=new Dispatch(root,web);
                    background.Connect(web);
                    win.FormClosed+=(ss,aa)=>dispatcher.Dispose();
                    web.WebMessageReceived+=(sender,a)=>{
                        var msg=a.TryGetWebMessageAsString();
                        if(background.Receive(msg))return;
                        if(msg.StartsWith("cxrun\n")||msg.StartsWith("cxstop\n")){dispatcher.Receive(msg);return;}
                        if(msg.StartsWith("save\n")){
                            try{
                                string[] parts=msg.Split(new char[]{'\n'},3);
                                string filename=Path.GetFileName(parts[1]);
                                string ext=Path.GetExtension(filename).ToLowerInvariant();
                                if(!new string[]{".txt",".json",".csv"}.Contains(ext))return;
                                string path;
#if TEST
                                path=Path.Combine(root,filename);
#else
                                using(var dlg=new SaveFileDialog{Title="导出工作台数据",FileName=filename,Filter="Eleven 文件|*"+ext,DefaultExt=ext.Substring(1),OverwritePrompt=true}){
                                    if(dlg.ShowDialog(win)!=DialogResult.OK)return;
                                    path=dlg.FileName;
                                }
#endif
                                if(!Path.GetExtension(path).Equals(ext,StringComparison.OrdinalIgnoreCase))throw new IOException("请保留原文件扩展名");
                                File.WriteAllText(path,parts[2],new UTF8Encoding(false));
                                web.PostWebMessageAsString("result:已导出到 "+path);
                            }catch(Exception ex){web.PostWebMessageAsString("result:导出失败 · "+ex.Message);}
                        }
                        if(msg=="folder")Process.Start("explorer.exe","\""+root+"\"");
                        if(msg=="select"){
                            using(var dlg=new OpenFileDialog{Title="选择本地素材（仅记录路径）",Multiselect=true}){
                                if(dlg.ShowDialog(win)==DialogResult.OK)web.PostWebMessageAsString(String.Join("\n",dlg.FileNames));
                            }
                        }
                    };
                    string html;
                    using(var s=new StreamReader(Assembly.GetExecutingAssembly().GetManifestResourceStream("app.html")))html=s.ReadToEnd();
#if TEST
                    web.NavigationCompleted+=async (sender,args)=>{
                        try{
                            System.Threading.Tasks.Task delay=System.Threading.Tasks.Task.Delay(400);await delay;
                            File.WriteAllText(Path.Combine(root,"state.txt"),await web.ExecuteScriptAsync("[location.href.slice(0,90),document.title,document.body.innerText.slice(0,600),document.scripts.length,typeof render,window.fault]"));
                            string code=File.ReadAllText(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"qa.js"));
                            foreach(string part in code.Split(new string[]{"// ---"},StringSplitOptions.None)){
                                string output=await web.ExecuteScriptAsync("(()=>{try{"+part+";return 'OK'}catch(e){return e.stack+' '+e.message}})()");
                                File.AppendAllText(Path.Combine(root,"qa.log"),output+"\n");
                                if(output!="\"OK\"")break;
                                if(part.Contains("WAIT_BACKGROUND_TICK")){
                                    await System.Threading.Tasks.Task.Delay(800);
                                    if(win.Visible)throw new Exception("工作台未隐藏");
                                    await System.Threading.Tasks.Task.Delay(15800);
                                    if(win.Visible)throw new Exception("工作台已离开后台");
                                }else await System.Threading.Tasks.Task.Delay(230);
                                using(var f=File.Create(Path.Combine(root,"view"+File.ReadAllLines(Path.Combine(root,"qa.log")).Length+".png")))await web.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,f);
                            }
                        }catch(Exception ex){Failure(root,ex);}finally{win.Close();}
                    };
#endif
                    #if TEST
                    await web.AddScriptToExecuteOnDocumentCreatedAsync("window.addEventListener('error',e=>window.fault=[e.message,e.lineno]);");
#endif
                    web.NavigateToString(html);
                }catch(Exception ex){Failure(root,ex);win.Close();}
            };
            Application.Run(win);
        }
    }
}
