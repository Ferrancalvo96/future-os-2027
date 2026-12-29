import {categories,levels,weekdays,Item} from './model'
export const types:Record<string,string>={task:'Task',goal:'Goal',check:'Daily check-in',habit:'Habit',workout:'Workout',lead:'Lead',journal:'Journal entry',post:'Content',money:'Personal finance',vision:'Life vision',word:'Vocabulary',business:'Business entry',learn:'Learning',experience:'Experience',settings:'Preferences',pillar:'Life pillar',prompt:'Reflection prompt',review:'Review',session:'Meditation',health:'Recovery',project:'Project'}
export const journals=['Daily Journal','Gratitude','Personal Reflections','Purpose','Ideas','Emotional Check-in','Lessons Learned','Memories']
export const sport=['Running','Pickleball','Tennis coaching','Strength','Mobility','Rest','Tournament','Race']
export const techniques=['Serve','Return','Dinks','Third-shot drops','Drives','Resets','Volleys','Transition game','Positioning','Decision-making']
export const stages=['Idea','Scripted','Ready to film','Filmed','Editing','Scheduled','Published']
export const pipeline=['Prospect','Contacted','Meeting booked','Proposal sent','Negotiation','Won','Lost']
export const status=['Not started','In progress','On track','Needs attention','Paused','Completed','Archived']
export const intensity=['1','2','3','4','5','6','7','8','9','10']
export const content=['Tennis coaching','Technique','Tactics','Training','Coaching in NYC','Athletic lifestyle','Sports fashion','Discipline and mindset','Pickleball','Personal reflections','Behind the scenes','Cinematic storytelling']
export type Field=[string,string,(string|string[])?,boolean?]
export function fields(x:Item):Field[]{
const date:Field=['date','Date','date'],time:Field=['time','Start time','time'],notes:Field=['notes','Notes','area'],goal:Field=['goal','Related goal','goals'],priority:Field=['priority','Priority',levels],until:Field=['until','Target date','date']
const params:Record<string,Field[]>={
task:[['date','Date · leave blank for inbox','date'],time,['end','End time','time'],['category','Category',categories],priority,['repeat','Repeat',['Once','Daily','Weekly','Monthly']],['until','Repeat until','date'],goal,['focus','Focus date','date'],notes],
habit:[['routine','Routine',['Morning','Day','Evening']],['days','Active days · leave rest days off',weekdays,true],['essential','Show in essentials','check'],['reminder','Reminder time · in app','time'],goal,notes],
goal:[['pillar','Life pillar','pillars'],['level','Level',['Annual goal','Quarterly objective','Monthly milestone','Weekly action']],['parent','Parent goal','goals'],['quarter','Quarterly priority','check'],['description','Description','area'],['why','Personal motivation','area'],['date','Start date','date'],until,priority,['status','Status',status],['measure','Measurement',['Qualitative','Numeric']],...(x.measure==='Numeric'?[['baseline','Baseline','number'],['current','Current value','number'],['target','Target value','number'],['unit','Unit']] as Field[]:[]),['next','Next action'],notes],
settings:[['zone','Time zone',Array.from(new Set([x.zone,'America/New_York','Europe/Madrid','UTC',...Intl.supportedValuesOf('timeZone')]))],['theme','Appearance',['Light','Dark']],['currency','Currency',Intl.supportedValuesOf('currency')],['unit','Distance',['km','mi']],['intention','Default intention'],['experience','Running experience',['New','Recreational','Experienced']],['mileage','Weekly distance','number'],['days','Available training days',weekdays,true],['posts','Quality posts per week'],['targets','Monthly business milestones · USD'],['reset','Weekly reset day',weekdays]],
check:[['energy','Energy',intensity],['mood','Mood'],['sleep','Sleep quality',intensity],['intention','Intention'],notes],
vision:[['mission','Personal mission','area'],['values','Core values','area'],['aspirations','Long-term aspirations','area'],['year','Annual intentions','area'],['quote','Quote'],['notes','Reflections','area']],
workout:[date,time,['type','Activity',sport],['status','Status',['Planned','Completed']],['minutes','Duration · minutes','number'],['distance','Distance','number'],['unit','Unit',['km','mi']],['rpe','Perceived exertion',intensity],...(x.type==='Pickleball'||x.type==='Tournament'?[['dupr','DUPR','number'],['result','Match result',['Win','Loss']],['opponent','Opponent'],['technical','Development focus',techniques],['plan','Technical plan','area']] as Field[]:[]),['notes','Notes & physical sensations','area']],
health:[date,['sleep','Hours slept','number'],['water','Hydration · liters','number'],['energy','Energy',intensity],['food','Nutrition','area'],notes],
lead:[date,['stage','Stage',pipeline],['contact','Contact'],['next','Next step'],['until','Follow-up','date'],notes],
business:[date,['type','Type',['Revenue','Expense','Recurring revenue snapshot','Active clients snapshot','Sales meeting','Proposal','Deep work hours','Priority','Idea','Automation','Strategy','Weekly review']],['amount','Amount or count','number'],notes],
project:[date,until,['status','Status',status],['client','Client'],notes],
post:[date,['stage','Production stage',stages],['topic','Content pillar',content],['format','Format',['Reel','Carousel','Photo','Story','Collaboration','Brand opportunity']],['hook','Hook'],['script','Script','area'],['caption','Caption','area'],['shots','Shot list','area'],['ref','Visual references'],['partner','Collaborator'],...['Followers','Reach','Engagement','Saves','Shares'].map((v):Field=>[v,v+(v==='Followers'?' · snapshot':' · count'),'number']),notes],
word:[date,['language','Language',['English','Spanish']],['definition','Definition'],['translation','Translation'],['example','Example sentence'],['mastery','Mastery',['Learning','Familiar','Confident']],['until','Next review','date']],
learn:[date,['type','Type',['English','Spanish','Speaking','Pronunciation','Leadership','Reading']],['minutes','Minutes','number'],notes],
money:[date,['type','Type',['Income','Expense','Monthly budget','Savings goal','Emergency fund','Investment','Net worth']],['amount','Amount','number'],['target','Target','number'],notes],
experience:[date,['type','Type',['Bucket list','Travel wishlist','Reading','Creative hobbies','Music','Memory','Relationship intention','Personal plan','Experience']],notes],
pillar:[notes],prompt:[],session:[date,['minutes','Minutes','number'],notes]
}
return params[x.kind]||[notes]
}
