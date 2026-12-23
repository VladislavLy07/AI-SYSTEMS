#include <iostream>
#include <cctype>
#include <string>
#include <sstream>
#ifdef _WIN32
#include <winsock2.h>
#else
#include <arpa/inet.h>
#include <unistd.h>
#include <signal.h>
using SOCKET=int;
#define INVALID_SOCKET (-1)
#define closesocket close
#endif
using namespace std;
// One request per TCP connection. Only Content-Length framing is supported.
string handle(SOCKET c){
 string request; char buf[2048];
 auto more=[&](){int n=recv(c,buf,sizeof(buf),0);
 if(n<=0)return false;
 request.append(buf,n);return true;};
 while(request.find("\r\n\r\n")==string::npos){
  if(request.size()>16384||!more())return "";
 }
 auto offset=request.find("\r\n\r\n")+4;
 istringstream in(request.substr(0,offset));
 string method,path,version,line;
 if(!(in>>method>>path>>version))return "";
 getline(in,line);
 size_t length=0;
 while(getline(in,line)&&line!="\r"){
  for(char &ch:line)ch=tolower((unsigned char)ch);
  if(line.find("content-length:")==0){
   istringstream value(line.substr(15));
   if(!(value>>length)||length>65536)return "";
  }
 }
 while(request.size()<offset+length)if(!more())return "";
 string output="AI SYSTEMS / HTTP\nMethod: "+method+"\nURL: "+path+"\nVersion: "+version+
 "\nHeaders:\n"+request.substr(request.find("\r\n")+2,offset-request.find("\r\n")-2)+
 "Body: "+request.substr(offset,length);
 cout<<output<<endl;return output;
}
int main(){
#ifdef _WIN32
 WSADATA w;if(WSAStartup(MAKEWORD(2,2),&w))return 1;
#else
 signal(SIGPIPE,SIG_IGN);
#endif
 SOCKET s=socket(AF_INET,SOCK_STREAM,0);
 sockaddr_in a{};a.sin_family=AF_INET;a.sin_port=htons(8000);
 a.sin_addr.s_addr=htonl(INADDR_LOOPBACK);
 int on=1;setsockopt(s,SOL_SOCKET,SO_REUSEADDR,(char*)&on,sizeof(on));
 if(bind(s,(sockaddr*)&a,sizeof(a))||listen(s,5))return 2;
 cout<<"http://127.0.0.1:8000/demo?lab=10"<<endl;
 for(;;){
  SOCKET c=accept(s,nullptr,nullptr);if(c==INVALID_SOCKET)break;
#ifdef _WIN32
  DWORD waitMs=3000;
#else
  timeval waitMs{3,0};
#endif
  setsockopt(c,SOL_SOCKET,SO_RCVTIMEO,(const char*)&waitMs,sizeof waitMs);
  auto body=handle(c);
  bool html=body.find("Method: GET\nURL: /\n")!=string::npos;
  if(html)body="<!doctype html><meta charset=utf-8><h1>AI SYSTEMS</h1><p>C++ / TCP / HTTP</p>";
  string msg=string("HTTP/1.1 ")+(body.empty()?"400 Bad Request":"200 OK")+
  "\r\nContent-Type: "+(html?"text/html":"text/plain")+"; charset=utf-8\r\nConnection: close\r\nContent-Length: "+
  to_string(body.size())+"\r\n\r\n"+body;
  for(size_t i=0;i<msg.size();){int n=send(c,msg.data()+i,msg.size()-i,0);if(n<=0)break;i+=n;}
  closesocket(c);
 }
 closesocket(s);
#ifdef _WIN32
 WSACleanup();
#endif
}
