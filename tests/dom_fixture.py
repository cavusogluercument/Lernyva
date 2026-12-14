from html.parser import HTMLParser
from pathlib import Path
import json,sys
VOID=set('area base br col embed hr img input link meta param source track wbr'.split())
class Parser(HTMLParser):
 def __init__(self):super().__init__(convert_charrefs=True);self.root={'tag':'root','attrs':{},'children':[]};self.stack=[self.root]
 def handle_starttag(self,tag,attrs):
  node={'tag':tag,'attrs':dict(attrs),'children':[]};self.stack[-1]['children'].append(node)
  if tag not in VOID:self.stack.append(node)
 def handle_startendtag(self,tag,attrs):self.handle_starttag(tag,attrs);self.handle_endtag(tag)
 def handle_endtag(self,tag):
  for i in range(len(self.stack)-1,0,-1):
   if self.stack[i]['tag']==tag:del self.stack[i:];break
 def handle_data(self,data):
  if self.stack[-1]['tag'] not in ('script','style'):self.stack[-1]['children'].append(data)
p=Parser();p.feed(Path('web/index.html').read_text());print(json.dumps(p.root,ensure_ascii=False))
