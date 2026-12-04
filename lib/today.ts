// "Hôm nay" theo giờ Việt Nam (server chạy UTC): yyyy-mm-dd.
const ISO = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' })
const LONG = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Ho_Chi_Minh', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

export const todayVN = (d = new Date()) => ISO.format(d)
export const longDayVN = (d = new Date()) => LONG.format(d)
