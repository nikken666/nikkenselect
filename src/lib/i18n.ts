export type Lang = 'en' | 'zh' | 'ms';
const en = {
  tShop: 'Shop', tCar: 'My car', tCart: 'Cart', tAcct: 'Account',
  hello: 'Selected parts for Malaysian roads', helloSub: 'Genuine brands from the official NIKKEN distributor in Malaysia. Pick up at our branches or get it delivered.',
  find: 'Find parts for your car', make: 'Make', model: 'Model', choose: 'Choose', fitsFor: 'Showing fit for', clear: 'Clear', fits: 'Fits your car', noFit: 'Not listed for your car',
  all: 'All parts', allB: 'All brands', c_all: 'All', retail: 'Retail price', trade: 'Trade price', add: 'Add to cart', added: 'Added to cart',
  side: 'Side', L: 'Left', R: 'Right', LR: 'Pair (L+R)', perPc: 'each', qty: 'Quantity', partFor: 'Fits', warranty: 'Warranty', stock: 'Stock', inStock: 'In stock', lowStock: 'Only a few left', outStock: 'Out of stock — order and we will confirm the date', sku: 'Part no.',
  cart: 'Your cart', emptyCart: 'Your cart is empty. Find parts for your car to start.', browse: 'Browse parts', subtotal: 'Subtotal', delivery: 'Delivery', total: 'Total', remove: 'Remove', free: 'Free',
  how: 'How do you want to get it?', pickup: 'Pick up', pickupS: 'Free · we WhatsApp you when it is ready', deliver: 'Deliver to me', deliverS: 'Courier to your address',
  where: 'Pickup point', state: 'State', name: 'Name', phone: 'Phone (WhatsApp)', email: 'Email (optional)', addr: 'Delivery address', note: 'Note for us (optional)',
  pay: 'Payment', online: 'Pay online', onlineS: 'Card · FPX online banking · GrabPay · processing fee added', wa: 'Bank transfer', waS: 'No fee · DuitNow QR or transfer, then upload your receipt',
  atPick: 'Pay at pickup', atPickS: 'No fee · cash or DuitNow QR at the counter', fee: 'Online payment fee', noFee: 'No fee', cod: 'Cash on delivery', codS: 'Pay the courier',
  place: 'Place order', placing: 'Placing order…', need: 'Fill in your name and phone number.', needAddr: 'Fill in your delivery address and state.', failed: 'The order could not be placed. Please try again or contact us on WhatsApp.',
  acct: 'Account', tradeTitle: 'Workshop / parts shop account', tradeSub: 'See your business prices and order in bulk. NIKKEN approves each account.', tradeLogin: 'Log in or apply', signedAs: 'Signed in as', pending: 'Waiting for approval', logout: 'Log out',
  orders: 'My orders on this phone', noOrders: 'No orders yet.', lang: 'Language', operated: 'Nikken Select is operated by NIKKEN Marketing Sdn Bhd, official distributor of NIKKEN in Malaysia.',
  contactWa: 'WhatsApp us', saveFee: 'Save {fee}',
};
type Dict = typeof en;
const zh: Dict = {
  tShop: '商店', tCar: '我的车', tCart: '购物车', tAcct: '账户',
  hello: '为马来西亚路况精选的配件', helloSub: 'NIKKEN 马来西亚官方代理，正品多品牌。可到门店自取，或送货上门。',
  find: '按车型找配件', make: '品牌', model: '车型', choose: '请选择', fitsFor: '适配车型', clear: '清除', fits: '适合你的车', noFit: '暂无此车型',
  all: '全部配件', allB: '全部品牌', c_all: '全部', retail: '零售价', trade: '批发价', add: '加入购物车', added: '已加入购物车',
  side: '左右', L: '左', R: '右', LR: '一对（左+右）', perPc: '每件', qty: '数量', partFor: '适用', warranty: '保修', stock: '库存', inStock: '有货', lowStock: '仅剩少量', outStock: '暂时缺货，可下单，我们会确认到货日期', sku: '零件号',
  cart: '购物车', emptyCart: '购物车是空的。先按车型找配件吧。', browse: '浏览配件', subtotal: '小计', delivery: '运费', total: '合计', remove: '删除', free: '免费',
  how: '怎么取货？', pickup: '门店自取', pickupS: '免费 · 备好后 WhatsApp 通知你', deliver: '送货上门', deliverS: '快递送到你的地址',
  where: '取货地点', state: '州属', name: '姓名', phone: '电话（WhatsApp）', email: '电邮（可选）', addr: '送货地址', note: '备注（可选）',
  pay: '付款方式', online: '网上付款', onlineS: '信用卡 · FPX 网银 · GrabPay · 需另付手续费', wa: '银行转账', waS: '无手续费 · DuitNow QR 或转账，然后上传收据',
  atPick: '取货时付款', atPickS: '无手续费 · 柜台现金或 DuitNow QR', fee: '网上付款手续费', noFee: '无手续费', cod: '货到付款', codS: '付给送货员',
  place: '确认下单', placing: '正在下单…', need: '请填写姓名和电话。', needAddr: '请填写送货地址和州属。', failed: '下单失败，请再试一次或用 WhatsApp 联系我们。',
  acct: '账户', tradeTitle: '车行 / 门市店账户', tradeSub: '查看批发价并批量下单。每个账户由 NIKKEN 审核。', tradeLogin: '登录或申请', signedAs: '已登录', pending: '等待审核', logout: '退出',
  orders: '本机的订单', noOrders: '还没有订单。', lang: '语言', operated: '日研优选由 NIKKEN Marketing Sdn Bhd 经营，NIKKEN 马来西亚官方代理。',
  contactWa: 'WhatsApp 联系我们', saveFee: '省 {fee}',
};
const ms: Dict = {
  tShop: 'Kedai', tCar: 'Kereta saya', tCart: 'Troli', tAcct: 'Akaun',
  hello: 'Alat ganti pilihan untuk jalan Malaysia', helloSub: 'Jenama tulen daripada pengedar rasmi NIKKEN di Malaysia. Ambil di cawangan kami atau dihantar ke rumah.',
  find: 'Cari alat ganti untuk kereta anda', make: 'Jenama', model: 'Model', choose: 'Pilih', fitsFor: 'Padanan untuk', clear: 'Padam', fits: 'Sesuai untuk kereta anda', noFit: 'Tiada untuk kereta anda',
  all: 'Semua alat ganti', allB: 'Semua jenama', c_all: 'Semua', retail: 'Harga runcit', trade: 'Harga borong', add: 'Tambah ke troli', added: 'Ditambah ke troli',
  side: 'Sisi', L: 'Kiri', R: 'Kanan', LR: 'Sepasang (K+K)', perPc: 'seunit', qty: 'Kuantiti', partFor: 'Sesuai untuk', warranty: 'Waranti', stock: 'Stok', inStock: 'Ada stok', lowStock: 'Tinggal sedikit', outStock: 'Kehabisan stok — buat pesanan, kami akan sahkan tarikh', sku: 'No. alat',
  cart: 'Troli anda', emptyCart: 'Troli anda kosong. Cari alat ganti untuk kereta anda dahulu.', browse: 'Lihat alat ganti', subtotal: 'Jumlah kecil', delivery: 'Penghantaran', total: 'Jumlah', remove: 'Buang', free: 'Percuma',
  how: 'Bagaimana anda mahu terima?', pickup: 'Ambil sendiri', pickupS: 'Percuma · kami WhatsApp bila sudah siap', deliver: 'Hantar kepada saya', deliverS: 'Kurier ke alamat anda',
  where: 'Lokasi ambil', state: 'Negeri', name: 'Nama', phone: 'Telefon (WhatsApp)', email: 'E-mel (pilihan)', addr: 'Alamat penghantaran', note: 'Nota untuk kami (pilihan)',
  pay: 'Bayaran', online: 'Bayar dalam talian', onlineS: 'Kad · FPX · GrabPay · caj pemprosesan dikenakan', wa: 'Pindahan bank', waS: 'Tiada caj · DuitNow QR atau pindahan, kemudian muat naik resit',
  atPick: 'Bayar semasa ambil', atPickS: 'Tiada caj · tunai atau DuitNow QR di kaunter', fee: 'Caj bayaran dalam talian', noFee: 'Tiada caj', cod: 'Bayar semasa terima', codS: 'Bayar kepada kurier',
  place: 'Buat pesanan', placing: 'Sedang membuat pesanan…', need: 'Isi nama dan nombor telefon.', needAddr: 'Isi alamat penghantaran dan negeri.', failed: 'Pesanan tidak berjaya. Cuba lagi atau hubungi kami di WhatsApp.',
  acct: 'Akaun', tradeTitle: 'Akaun bengkel / kedai alat ganti', tradeSub: 'Lihat harga borong dan buat pesanan pukal. NIKKEN meluluskan setiap akaun.', tradeLogin: 'Log masuk atau mohon', signedAs: 'Log masuk sebagai', pending: 'Menunggu kelulusan', logout: 'Log keluar',
  orders: 'Pesanan di telefon ini', noOrders: 'Belum ada pesanan.', lang: 'Bahasa', operated: 'Nikken Select dikendalikan oleh NIKKEN Marketing Sdn Bhd, pengedar rasmi NIKKEN di Malaysia.',
  contactWa: 'WhatsApp kami', saveFee: 'Jimat {fee}',
};
export const DICT: Record<Lang, Dict> = { en, zh, ms };
export type Key = keyof Dict;
