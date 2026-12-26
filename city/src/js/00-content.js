/* ---------- content ----------
   Chinese is written with a space between words. The build collects every word from these strings, takes pinyin and
   meanings from the reader's dictionary, and fails if a word is missing (add it to GLOSS in build.mjs). */
const BASE_KNOWN=[...'的一是不了在人有我他这中大来上国个到说们为子和你地出道也时年得就那要下以生会自着去之过家学对可她里后小么心多天而能好都然没日于起还发成事只作当想看文无开手十用主行方又如前所本见经头面公同三已老从动两长'];
const DAYS=['星期天','星期一','星期二','星期三','星期四','星期五','星期六'];
const NUM=['零','一','二','三','四','五','六'];
const WX={晴:'sun',阴:'cloud',下雨:'rain',刮风:'wind'};
/* What opens as more words are read without help. */
const OPEN=[{k:'menu2',n:12,msg:'The noodle shop has a longer menu'},{k:'pharm',n:20,msg:'The 药店 is open'},{k:'line2',n:28,msg:'Metro line 2 is running'},{k:'menu3',n:45,msg:'More on the menu and the shelves'}];

/* zh, price, picture, food, mood, kind (e eat, d drink), tier, spicy choice, English */
const DISH=[['牛肉 面',22,'🍜',55,8,'e',1,1,'beef noodles'],['鸡蛋 面',16,'🍜',45,4,'e',1,1,'egg noodles'],['米饭',3,'🍚',20,0,'e',1,0,'rice'],['茶',5,'🍵',2,8,'d',1,0,'tea'],['水',2,'💧',1,2,'d',1,0,'water'],
 ['饺子',18,'🥟',50,8,'e',2,0,'dumplings'],['鸡肉 饭',20,'🍛',55,6,'e',2,1,'chicken with rice'],['蔬菜 汤',10,'🥣',22,4,'e',2,0,'vegetable soup'],['可乐',5,'🥤',4,6,'d',2,0,'cola'],
 ['包子',4,'🥯',18,4,'e',3,0,'steamed bun'],['鱼 汤',25,'🍲',45,9,'e',3,1,'fish soup'],['羊肉 面',26,'🍜',58,9,'e',3,1,'lamb noodles'],['啤酒',8,'🍺',3,9,'d',3,0,'beer'],['果汁',9,'🧃',5,7,'d',3,0,'fruit juice']];
/* zh, price, picture, kind (e eat, d drink, t thing, f furniture), food, mood, tier, English */
const SHELF={'水果':[['苹果',4,'🍎','e',12,3,1,'apple'],['香蕉',3,'🍌','e',12,3,1,'banana'],['西瓜',15,'🍉','e',22,8,2,'watermelon'],['橙子',5,'🍊','e',12,3,3,'orange']],
 '饮料':[['牛奶',6,'🥛','d',12,3,1,'milk'],['水',2,'💧','d',1,1,1,'water'],['可乐',4,'🥤','d',3,6,1,'cola'],['果汁',8,'🧃','d',5,6,2,'fruit juice'],['茶',5,'🍵','d',1,7,2,'tea'],['啤酒',7,'🍺','d',3,8,3,'beer']],
 '食品':[['面包',8,'🍞','e',28,3,1,'bread'],['鸡蛋',9,'🥚','e',18,1,1,'eggs'],['米',20,'🌾','t',0,0,1,'uncooked rice'],['盐',3,'🧂','t',0,0,2,'salt'],['糖',6,'🍬','e',5,8,2,'sweets; sugar'],['饼干',9,'🍪','e',18,7,3,'biscuits']],
 '日用品':[['伞',30,'☂️','t',0,0,1,'umbrella'],['毛巾',12,'🧖','t',0,0,1,'towel'],['牙刷',6,'🪥','t',0,0,2,'toothbrush'],['杯子',10,'🥛','t',0,0,2,'cup'],['洗发水',25,'🧴','t',0,0,3,'shampoo']],
 '家具':[['椅子',60,'🪑','f',0,6,1,'chair'],['灯',45,'💡','f',0,8,1,'lamp'],['桌子',90,'','f',0,8,1,'table'],['花',20,'🌷','f',0,6,1,'flowers'],['画',70,'🖼️','f',0,10,2,'painting'],['电视',300,'📺','f',0,20,3,'television']]};
const ITEMS={};for(const s in SHELF)for(const i of SHELF[s])ITEMS[i[0]]=i;
for(const d of DISH)if(!ITEMS[d[0]])ITEMS[d[0]]=[d[0],d[1],d[2],d[5],d[3],d[4],d[6],d[8]];

const PLACE={b1:['1 号 楼','Building 1'],b2:['2 号 楼','Building 2'],b3:['3 号 楼','Building 3'],noodle:['面馆','Noodle shop',7,22],shop:['超市','Supermarket',8,22],pharm:['药店','Pharmacy',9,20],metro:['地铁站','Metro station',5,24.5],park:['和平 公园','Peace Park']};
const WHO={landlord:'房东',wang:'王 阿姨',li:'小李',boss:'面馆 老板',wx:'天气'};

/* Delivery slips. a: address texts per building, n: notes with the right action. */
const ADDR={b1:[['1 号 楼','Building 1'],['面馆 左边 的 楼','the building to the left of the noodle shop'],['街 的 西边 ， 第一 个 楼','west end of the street, the first building']],
 b2:[['2 号 楼','Building 2'],['面馆 和 超市 中间 的 楼','the building between the noodle shop and the supermarket'],['超市 左边 的 楼','the building to the left of the supermarket']],
 b3:[['3 号 楼','Building 3'],['药店 右边 的 楼','the building to the right of the pharmacy'],['街 的 东边 ， 药店 旁边 的 楼','east end of the street, the building next to the pharmacy']]};
const NOTE=[['请 放 在 门口 。','Please leave it at the door.','放',1],['请 敲门 。','Please knock.','敲',1],['请 打 电话 。','Please call.','打',1],
 ['孩子 在 睡觉 ， 请 不要 敲门 。 放 在 门口 就 好 。','The child is asleep, please do not knock. Just leave it at the door.','放',2],['我 在 家 ， 请 敲门 。 不要 放 在 门口 。','I am at home, please knock. Do not leave it at the door.','敲',2],['我 听 不 见 敲门 ， 到 了 请 打 电话 。','I cannot hear knocking. Please call when you arrive.','打',2]];
const DROP=[['放','放 在 门口'],['敲','敲门'],['打','打 电话']];

/* Metro. Stations in order; lines cross at 人民 广场. */
const LINE={1:['火车站','人民 广场','和平 街','大学','医院','机场'],2:['动物园','博物馆','人民 广场','图书馆','市场']};
const HOME_ST='和平 街';
const STEN={'火车站':'Railway station','人民 广场':"People's Square",'和平 街':'Peace Street','大学':'University','医院':'Hospital','机场':'Airport','动物园':'Zoo','博物馆':'Museum','图书馆':'Library','市场':'Market'};
const EXIT={'火车站':[['火车站 入口','railway station entrance'],['出租车','taxis'],['公园 南门','south gate of the park']],'人民 广场':[['电影院','cinema'],['银行','bank'],['咖啡馆','café']],'和平 街':[['和平 街','Peace Street'],['学校','school']],
 '大学':[['大学 南门','south gate of the university'],['大学 北门','north gate of the university'],['书店','bookshop']],'医院':[['医院 入口','hospital entrance'],['药店','pharmacy'],['停车场','car park']],'机场':[['国内 出发','domestic departures'],['国际 出发','international departures'],['出租车','taxis']],
 '动物园':[['动物园 东门','east gate of the zoo'],['动物园 西门','west gate of the zoo'],['停车场','car park']],'博物馆':[['博物馆 入口','museum entrance'],['酒店','hotel'],['邮局','post office']],'图书馆':[['图书馆 北门','north gate of the library'],['图书馆 南门','south gate of the library'],['银行','bank']],'市场':[['水果 市场','fruit market'],['衣服 市场','clothes market'],['停车场','car park']]};
/* A sight at a station: exit index, sign, ticket, hours, day closed, mood, picture */
const SIGHT={'大学':[2,'书店 。 看 书 免费 。','A bookshop. Reading is free.',0,9,21,-1,14,'📚'],'动物园':[0,'门票 30 元 。 今天 能 看 大熊猫 。','Ticket 30 yuan. You can see giant pandas today.',30,9,17,-1,40,'🐼'],
 '博物馆':[0,'门票 20 元 。 星期一 休息 。','Ticket 20 yuan. Closed on Mondays.',20,9,17,1,34,'🏺'],'图书馆':[1,'免费 。 请 安静 。','Free. Please be quiet.',0,8,20,-1,18,'📖'],'市场':[0,'水果 很 便宜 。 5 元 三 个 。','Fruit is cheap. Three for 5 yuan.',5,6,18,-1,12,'🍊'],
 '人民 广场':[0,'电影 票 35 元 。 下午 和 晚上 有 电影 。','Cinema ticket 35 yuan. Films in the afternoon and evening.',35,12,23,-1,32,'🎬'],'火车站':[2,'公园 里 不要 骑 自行车 。','Do not ride bicycles in the park.',0,6,22,-1,15,'🌳']};

/* Illness: symptom, picture text, medicine label, pills a time, times a day, after food */
const ILL=[['头疼','Your head hurts',2,3,1],['肚子疼','Your stomach hurts',1,2,0],['咳嗽','You keep coughing',2,2,1],['感冒','You have caught a cold',1,3,1]];

/* First days. Each step waits for its condition, then sends a message. */
const STORY=[
 {when:()=>true,who:'landlord',zh:'你好 ！ 欢迎 你 ！ 你 的 家 在 2 号 楼 ， 3 层 ， 302 。 我 在 门口 等 你 。',en:'Hello! Welcome! Your home is in Building 2, floor 3, number 302. I am waiting for you at the door.',task:{k:'home'}},
 {when:()=>G.home,who:'landlord',zh:'楼 左边 有 面馆 ， 右边 有 超市 。 饿 了 就 去 吃 饭 吧 ！',en:'There is a noodle shop to the left of the building and a supermarket to the right. If you are hungry, go and eat!',task:{k:'eat'}},
 {when:()=>G.ate,who:'wang',zh:'你好 ！ 我 是 王 阿姨 ， 我 住在 3 层 ， 301 。 你 能 帮 我 买 牛奶 和 苹果 吗 ？',en:'Hello! I am Auntie Wang, I live on floor 3, number 301. Can you help me buy milk and an apple?',task:{k:'buy',need:['牛奶','苹果'],b:'b2',f:3,n:'301',pay:50}},
 {when:()=>G.friends.wang,who:'boss',zh:'你好 ！ 我 是 面馆 的 老板 。 我们 找 人 送 外卖 ， 一 次 15 元 。 你 想 工作 吗 ？ 来 面馆 找 我 。',en:'Hello! I am the owner of the noodle shop. We are looking for someone to deliver takeaway, 15 yuan a time. Would you like to work? Come and find me at the noodle shop.',fx:()=>{G.job=true}},
 {when:()=>G.d>=2&&G.sent>0||G.d>=3,who:'li',zh:'我 是 小李 ！ 今天 下午 3 点 见面 ， 好 吗 ？ 坐 地铁 去 大学 ， 我 在 大学 南门 等 你 。',en:"It's Xiao Li! Shall we meet at 3 this afternoon? Take the metro to the university. I will wait for you at the south gate.",task:{k:'meet',st:'大学',ex:0,at:15}}];
/* Repeating messages. */
const ASK=[['wang','你 去 超市 吗 ？ 请 帮 我 买 @ 。 我 在 301 等 你 。','Are you going to the supermarket? Please buy me @. I am waiting for you at 301.'],['wang','我 想 吃 早饭 ， 可是 家 里 没有 @ 。 你 能 买 吗 ？ 我 在 3 层 ， 301 。','I want breakfast, but there is no @ at home. Can you buy some? I am on floor 3, 301.'],['landlord','今天 有 朋友 来 我 家 。 请 帮 我 买 @ 。 我 住在 1 号 楼 ， 6 层 ， 602 。','A friend is coming to my home today. Please buy me @. I live in Building 1, floor 6, 602.']];
const MEET=[['我 想 去 @ 。 % 见 ， 好 吗 ？ 我 在 # 等 你 。','I want to go to the @. Meet %? I will wait at the #.'],['你 有 时间 吗 ？ 我们 去 @ 吧 。 我 % 在 # 等 你 。','Do you have time? Let us go to the @. I will wait for you % at the #.']];
/* Street signs that only want to be read. */
const SIGNS=[[12.6,7.2,'和平 街','Peace Street'],[24,6.9,'禁止 停车','No parking'],[17.4,12.4,'请 不要 走 草地','Please keep off the grass']];
