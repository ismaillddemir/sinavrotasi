const sharedIds=new Set(["F052-Q003", "F052-Q004", "F052-Q005", "F052-Q006", "F052-Q007", "F052-Q008", "F052-Q009", "F052-Q010", "F052-Q011", "F052-Q012", "F052-Q013", "F052-Q014", "F052-Q015", "F052-Q016", "F052-Q017", "F066-Q003", "F066-Q004", "F066-Q005", "F066-Q006", "F066-Q007", "F066-Q008", "F066-Q009", "F066-Q010", "F066-Q011", "F066-Q012", "F066-Q013", "F066-Q014", "F066-Q015", "F066-Q016", "F066-Q017"])
const sharedRows=bank.filter(q=>sharedIds.has(q[0])).map(q=>[q[0],'Erzurum',...q.slice(2)])
// Use the same progress, drawing and star ID wherever a booklet recurs.
// Sakarya 2022 #3 is omitted here because the two keys differ.
const crossProvince=q=>q[0].startsWith('P077-')?'Erzurum':
  (/^(P033-|P034-|F052-)/.test(q[0]) && q[0]!=='P033-T03')?'Sakarya':''
const crossRows=bank.filter(crossProvince).map(q=>[q[0],crossProvince(q),...q.slice(2)])

// Same items in the Sivas forms. Do not create new stars for additional cities.
const sivasCommon=new Set(["F010-Q003", "F010-Q004", "F010-Q005", "F010-Q006", "F010-Q007", "F010-Q008", "F010-Q009", "F010-Q010", "F010-Q011", "F010-Q012", "F010-Q014", "F010-Q015", "F010-Q016", "F010-Q017", "F029-Q003", "F029-Q004", "F029-Q005", "F029-Q006", "F029-Q007", "F029-Q008", "F029-Q009", "F029-Q010", "F029-Q012", "F029-Q016", "F029-Q017", "F029-Q018", "F029-Q019", "F029-Q020", "F029-Q021", "F029-Q022", "F029-Q023", "F029-Q024", "F029-Q025", "F029-Q029", "F029-Q030", "F029-Q031", "F029-Q032", "F029-Q033", "F029-Q034", "F029-Q035", "F029-Q036", "F029-Q037", "F029-Q038"])
const sivasCopies=bank.filter(q=>sivasCommon.has(q[0])).flatMap(q=>['Erzurum','Sakarya'].map(c=>[q[0],c,...q.slice(2)]))
// Same answer and options in the Sakarya 2021 booklet. Keep original source numbering.
const common21=new Set(bank.filter(q=>/^P032-(T\d\d|M(0[1-57-9]|1[0345])|F(0[1-9]|10)|S0[1-8]|D0[2-7])$/.test(q[0])).map(q=>q[0]))
const shared2021=bank.filter(q=>common21.has(q[0])).map(q=>[q[0],'Sakarya',...q.slice(2)])
const byProvince=bank.concat(sharedRows,crossRows,sivasCopies,shared2021)
const cityBank=c=>c?byProvince:bank
const sourceCity=q=>sivasCommon.has(q[0])?'Sivas / Erzurum / Sakarya':[q[1],sharedIds.has(q[0])?'Erzurum':'',common21.has(q[0])?"Sakarya":crossProvince(q)].filter(Boolean).join(' / ')
