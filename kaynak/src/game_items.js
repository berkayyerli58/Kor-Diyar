/* Kor Diyar — class-bound equipment definitions. Registration is the single
 source for the model, name, icon and automatic merchant stock. */
const KD_GEAR_MODELS=Object.freeze([
 {cls:'war',type:'zirh',tier:0,name:'Bronz Muhafız Zırhı',icon:'war_zirh_t0.webp',model:'assets/armor/war_armor_t0.glb',price:240,headMin:1.365,glove:0x2a1d16},
 {cls:'mag',type:'zirh',tier:0,name:'Kara Çırak Zırhı',icon:'mag_zirh_t0.webp',model:'assets/armor/mag_armor_t0.glb',price:240,headMin:1.61,glove:0x241d1c},
 {cls:'spi',type:'zirh',tier:0,name:'Ay Işığı Zırhı',icon:'spi_zirh_t0.webp',model:'assets/armor/spi_armor_t0.glb',price:240,headMin:1.39,glove:0xe6e4ea},
 {cls:'war',type:'silah',tier:0,name:'Demir Kılıç',icon:'war_sword_lv01.png',model:'assets/models/war_sword_lv01.glb',price:300},
 {cls:'mag',type:'silah',tier:0,name:'Çırak Asası',icon:'mag_staff_lv01.png',model:'assets/models/wpn_staff.json',price:300},
 {cls:'spi',type:'silah',tier:0,name:'Ay Çanı',icon:'spi_bell.svg',price:300},
 {cls:'war',type:'zirh',tier:1,name:'Akıncı Çeliği',icon:'war_zirh_t1.webp',model:'assets/armor/war_armor_t1.glb',price:1400,headMin:1.365,glove:0x3d2c20},
 {cls:'war',type:'zirh',tier:2,name:'Kızıl Alp Çeliği',icon:'war_zirh_t2.webp',model:'assets/armor/war_armor_t2.glb',price:5200,headMin:1.365,glove:0x231a18},
 {cls:'war',type:'zirh',tier:3,name:'Ejder Rünlü Zırh',icon:'war_zirh_t3.webp',model:'assets/armor/war_armor_t3.glb',price:17000,headMin:1.365,glove:0x14281f},
 {cls:'war',type:'silah',tier:1,name:'Akıncı Kılıcı',icon:'war_silah_t1.webp',model:'assets/silah/war_t1.glb',price:1500},
 {cls:'war',type:'silah',tier:2,name:'Kızıl Alp Palası',icon:'war_silah_t2.webp',model:'assets/silah/war_t2.glb',price:6000},
 {cls:'war',type:'silah',tier:3,name:'Ejder Rün Kılıcı',icon:'war_silah_t3.webp',model:'assets/silah/war_t3.glb',price:20000},
 {cls:'mag',type:'zirh',tier:1,name:'Gece Rünü Tuniği',icon:'mag_zirh_t1.webp',model:'assets/armor/mag_armor_t1.glb',price:1400,headMin:1.61,glove:0x24222e},
 {cls:'mag',type:'zirh',tier:2,name:'Zümrüt Kuzgun Zırhı',icon:'mag_zirh_t2.webp',model:'assets/armor/mag_armor_t2.glb',price:5200,headMin:1.61,glove:0x17201b},
 {cls:'mag',type:'zirh',tier:3,name:'Kor Güneşi Cübbesi',icon:'mag_zirh_t3.webp',model:'assets/armor/mag_armor_t3.glb',price:17000,headMin:1.61,glove:0x1f1112},
 {cls:'mag',type:'silah',tier:1,name:'Hilal Kristal Asa',icon:'mag_silah_t1.webp',model:'assets/silah/mag_t1.glb',price:1500},
 {cls:'mag',type:'silah',tier:2,name:'Zümrüt Pençe Asası',icon:'mag_silah_t2.webp',model:'assets/silah/mag_t2.glb',price:6000},
 {cls:'mag',type:'silah',tier:3,name:'Kor Güneşi Asası',icon:'mag_silah_t3.webp',model:'assets/silah/mag_t3.glb',price:20000},
 {cls:'spi',type:'zirh',tier:1,name:'Yeşim Lotus Zırhı',icon:'spi_zirh_t1.webp',model:'assets/armor/spi_armor_t1.glb',price:1400,headMin:1.39,glove:0xc9c4b4},
 {cls:'spi',type:'zirh',tier:2,name:'Mor Hilal Zırhı',icon:'spi_zirh_t2.webp',model:'assets/armor/spi_armor_t2.glb',price:5200,headMin:1.39,glove:0x37325a},
 {cls:'spi',type:'zirh',tier:3,name:'Altın Kanat Zırhı',icon:'spi_zirh_t3.webp',model:'assets/armor/spi_armor_t3.glb',price:17000,headMin:1.39,glove:0xcfc19f},
 {cls:'spi',type:'silah',tier:1,name:'Yeşim Lotus Çanı',icon:'spi_silah_t1.webp',model:'assets/silah/spi_t1.glb',price:1500},
 {cls:'spi',type:'silah',tier:2,name:'Mor Hilal Çanı',icon:'spi_silah_t2.webp',model:'assets/silah/spi_t2.glb',price:6000},
 {cls:'spi',type:'silah',tier:3,name:'Altın Kanat Çanı',icon:'spi_silah_t3.webp',model:'assets/silah/spi_t3.glb',price:20000},
 {cls:'war',type:'zirh',tier:4,name:'Demir Kule Zırhı',icon:'war_zirh_t4.webp',model:'assets/armor/war_armor_t4.glb',price:38250,headMin:1.365,glove:0x2a221d},
 {cls:'war',type:'silah',tier:4,name:'Demir Kule Baltası',icon:'war_silah_t4.webp',model:'assets/silah/war_t4.glb',price:45000},
 {cls:'war',type:'zirh',tier:5,name:'Gece Pulu Zırhı',icon:'war_zirh_t5.webp',model:'assets/armor/war_armor_t5.glb',price:72250,headMin:1.365,glove:0x17141d},
 {cls:'war',type:'silah',tier:5,name:'Gece Dişi',icon:'war_silah_t5.webp',model:'assets/silah/war_t5.glb',price:85000},
 {cls:'war',type:'zirh',tier:6,name:'Pirinç Muhafız Zırhı',icon:'war_zirh_t6.webp',model:'assets/armor/war_armor_t6.glb',price:119000,headMin:1.365,glove:0x2e2618},
 {cls:'war',type:'silah',tier:6,name:'Pirinç Yatağan',icon:'war_silah_t6.webp',model:'assets/silah/war_t6.glb',price:140000},
 {cls:'war',type:'zirh',tier:7,name:'Buzul Kanat Zırhı',icon:'war_zirh_t7.webp',model:'assets/armor/war_armor_t7.glb',price:178500,headMin:1.365,glove:0x2a3038},
 {cls:'war',type:'silah',tier:7,name:'Buz Kristali Kılıcı',icon:'war_silah_t7.webp',model:'assets/silah/war_t7.glb',price:210000},
 {cls:'war',type:'zirh',tier:8,name:'Kan Demiri Zırhı',icon:'war_zirh_t8.webp',model:'assets/armor/war_armor_t8.glb',price:263500,headMin:1.365,glove:0x25181a},
 {cls:'war',type:'silah',tier:8,name:'Kan Ayıran',icon:'war_silah_t8.webp',model:'assets/silah/war_t8.glb',price:310000},
 {cls:'war',type:'zirh',tier:9,name:'Hükümdar Zırhı',icon:'war_zirh_t9.webp',model:'assets/armor/war_armor_t9.glb',price:382500,headMin:1.365,glove:0x2a2012},
 {cls:'war',type:'silah',tier:9,name:'Hükümdar Kılıcı',icon:'war_silah_t9.webp',model:'assets/silah/war_t9.glb',price:450000},
 {cls:'mag',type:'zirh',tier:4,name:'Ak Kurt Kürkü',icon:'mag_zirh_t4.webp',model:'assets/armor/mag_armor_t4.glb',price:38250,headMin:1.61,glove:0x3a2618},
 {cls:'mag',type:'silah',tier:4,name:'Ak Kurt Asası',icon:'mag_silah_t4.webp',model:'assets/silah/mag_t4.glb',price:45000},
 {cls:'mag',type:'zirh',tier:5,name:'Ağ Dokuyan Zırhı',icon:'mag_zirh_t5.webp',model:'assets/armor/mag_armor_t5.glb',price:72250,headMin:1.61,glove:0x15101c},
 {cls:'mag',type:'silah',tier:5,name:'Ağ Asası',icon:'mag_silah_t5.webp',model:'assets/silah/mag_t5.glb',price:85000},
 {cls:'mag',type:'zirh',tier:6,name:'Çöl Yıldızı Giysisi',icon:'mag_zirh_t6.webp',model:'assets/armor/mag_armor_t6.glb',price:119000,headMin:1.61,glove:0x4e3a28},
 {cls:'mag',type:'silah',tier:6,name:'Çöl Yıldızı Asası',icon:'mag_silah_t6.webp',model:'assets/silah/mag_t6.glb',price:140000},
 {cls:'mag',type:'zirh',tier:7,name:'Fırtına Cübbesi',icon:'mag_zirh_t7.webp',model:'assets/armor/mag_armor_t7.glb',price:178500,headMin:1.61,glove:0x152036},
 {cls:'mag',type:'silah',tier:7,name:'Fırtına Asası',icon:'mag_silah_t7.webp',model:'assets/silah/mag_t7.glb',price:210000},
 {cls:'mag',type:'zirh',tier:8,name:'Kan Ayı Zırhı',icon:'mag_zirh_t8.webp',model:'assets/armor/mag_armor_t8.glb',price:263500,headMin:1.61,glove:0x171012},
 {cls:'mag',type:'silah',tier:8,name:'Kan Ayı Asası',icon:'mag_silah_t8.webp',model:'assets/silah/mag_t8.glb',price:310000},
 {cls:'mag',type:'zirh',tier:9,name:'Güneş Kâhini Zırhı',icon:'mag_zirh_t9.webp',model:'assets/armor/mag_armor_t9.glb',price:382500,headMin:1.61,glove:0x2a2018},
 {cls:'mag',type:'silah',tier:9,name:'Güneş Kâhini Asası',icon:'mag_silah_t9.webp',model:'assets/silah/mag_t9.glb',price:450000},
 {cls:'spi',type:'zirh',tier:4,name:'Kiraz Çiçeği Zırhı',icon:'spi_zirh_t4.webp',model:'assets/armor/spi_armor_t4.glb',price:38250,headMin:1.39,glove:0xe9d7cf},
 {cls:'spi',type:'silah',tier:4,name:'Kiraz Çanı',icon:'spi_silah_t4.webp',model:'assets/silah/spi_t4.glb',price:45000},
 {cls:'spi',type:'zirh',tier:5,name:'Gece Kelebeği Zırhı',icon:'spi_zirh_t5.webp',model:'assets/armor/spi_armor_t5.glb',price:72250,headMin:1.39,glove:0x1c1c36},
 {cls:'spi',type:'silah',tier:5,name:'Gece Feneri',icon:'spi_silah_t5.webp',model:'assets/silah/spi_t5.glb',price:85000},
 {cls:'spi',type:'zirh',tier:6,name:'Turna Zırhı',icon:'spi_zirh_t6.webp',model:'assets/armor/spi_armor_t6.glb',price:119000,headMin:1.39,glove:0x1f1f24},
 {cls:'spi',type:'silah',tier:6,name:'Turna Yelpazesi',icon:'spi_silah_t6.webp',model:'assets/silah/spi_t6.glb',price:140000},
 {cls:'spi',type:'zirh',tier:7,name:'Buz Nilüferi Zırhı',icon:'spi_zirh_t7.webp',model:'assets/armor/spi_armor_t7.glb',price:178500,headMin:1.39,glove:0xcfdfe8},
 {cls:'spi',type:'silah',tier:7,name:'Buz Nilüferi Çanı',icon:'spi_silah_t7.webp',model:'assets/silah/spi_t7.glb',price:210000},
 {cls:'spi',type:'zirh',tier:8,name:'Zümrüt Yılan Zırhı',icon:'spi_zirh_t8.webp',model:'assets/armor/spi_armor_t8.glb',price:263500,headMin:1.39,glove:0x0f2a20},
 {cls:'spi',type:'silah',tier:8,name:'Yılan Çanı',icon:'spi_silah_t8.webp',model:'assets/silah/spi_t8.glb',price:310000},
 {cls:'spi',type:'zirh',tier:9,name:'Güneş Ankası Zırhı',icon:'spi_zirh_t9.webp',model:'assets/armor/spi_armor_t9.glb',price:382500,headMin:1.39,glove:0x4a1a16},
 {cls:'spi',type:'silah',tier:9,name:'Anka Yelpazesi',icon:'spi_silah_t9.webp',model:'assets/silah/spi_t9.glb',price:450000},
 {cls:'war',type:'zirh',tier:10,name:'Buzul Şövalyesi Zırhı',icon:'war_zirh_t10.webp',model:'assets/armor/war_armor_t10.glb',price:552500,headMin:1.365,glove:0x2a3440},
 {cls:'war',type:'silah',tier:10,name:'Buz Dişi',icon:'war_silah_t10.webp',model:'assets/silah/war_t10.glb',price:650000},
 {cls:'war',type:'zirh',tier:11,name:'Fırtına Savaşçısı Zırhı',icon:'war_zirh_t11.webp',model:'assets/armor/war_armor_t11.glb',price:765000,headMin:1.365,glove:0x1b2230},
 {cls:'war',type:'silah',tier:11,name:'Fırtına Kılıcı',icon:'war_silah_t11.webp',model:'assets/silah/war_t11.glb',price:900000},
 {cls:'war',type:'zirh',tier:12,name:'Ejderha Muhafızı Zırhı',icon:'war_zirh_t12.webp',model:'assets/armor/war_armor_t12.glb',price:1275000,headMin:1.365,glove:0x2a1a14},
 {cls:'war',type:'silah',tier:12,name:'Ejderha Kesen',icon:'war_silah_t12.webp',model:'assets/silah/war_t12.glb',price:1500000},
 {cls:'war',type:'zirh',tier:13,name:'Kıyamet Hükümdarı Zırhı',icon:'war_zirh_t13.webp',model:'assets/armor/war_armor_t13.glb',price:2550000,headMin:1.365,glove:0x141216},
 {cls:'war',type:'silah',tier:13,name:'Kıyamet Kılıcı',icon:'war_silah_t13.webp',model:'assets/silah/war_t13.glb',price:3000000},
 {cls:'mag',type:'zirh',tier:10,name:'Buzul Ruh Cübbesi',icon:'mag_zirh_t10.webp',model:'assets/armor/mag_armor_t10.glb',price:552500,headMin:1.61,glove:0x2c3a4a},
 {cls:'mag',type:'silah',tier:10,name:'Buzul Ruh Asası',icon:'mag_silah_t10.webp',model:'assets/silah/mag_t10.glb',price:650000},
 {cls:'mag',type:'zirh',tier:11,name:'Fırtına Büyücüsü Cübbesi',icon:'mag_zirh_t11.webp',model:'assets/armor/mag_armor_t11.glb',price:765000,headMin:1.61,glove:0x1a2436},
 {cls:'mag',type:'silah',tier:11,name:'Fırtına Hâkimi Asası',icon:'mag_silah_t11.webp',model:'assets/silah/mag_t11.glb',price:900000},
 {cls:'mag',type:'zirh',tier:12,name:'Karanlık İmparator Cübbesi',icon:'mag_zirh_t12.webp',model:'assets/armor/mag_armor_t12.glb',price:1275000,headMin:1.61,glove:0x15111c},
 {cls:'mag',type:'silah',tier:12,name:'Karanlık Hükümdar Asası',icon:'mag_silah_t12.webp',model:'assets/silah/mag_t12.glb',price:1500000},
 {cls:'mag',type:'zirh',tier:13,name:'Sonsuz Gece Cübbesi',icon:'mag_zirh_t13.webp',model:'assets/armor/mag_armor_t13.glb',price:2550000,headMin:1.61,glove:0x120f1a},
 {cls:'mag',type:'silah',tier:13,name:'Sonsuz Gece Asası',icon:'mag_silah_t13.webp',model:'assets/silah/mag_t13.glb',price:3000000},
 {cls:'spi',type:'zirh',tier:10,name:'Buz Perisi Zırhı',icon:'spi_zirh_t10.webp',model:'assets/armor/spi_armor_t10.glb',price:552500,headMin:1.39,glove:0xcfdde8},
 {cls:'spi',type:'silah',tier:10,name:'Buz Çiçeği Çanı',icon:'spi_silah_t10.webp',model:'assets/silah/spi_t10.glb',price:650000},
 {cls:'spi',type:'zirh',tier:11,name:'Göksel Ay Zırhı',icon:'spi_zirh_t11.webp',model:'assets/armor/spi_armor_t11.glb',price:765000,headMin:1.39,glove:0xd4d8ea},
 {cls:'spi',type:'silah',tier:11,name:'Göksel Ay Çanı',icon:'spi_silah_t11.webp',model:'assets/silah/spi_t11.glb',price:900000},
 {cls:'spi',type:'zirh',tier:12,name:'Ruh İmparatoriçesi Zırhı',icon:'spi_zirh_t12.webp',model:'assets/armor/spi_armor_t12.glb',price:1275000,headMin:1.39,glove:0x3a2030},
 {cls:'spi',type:'silah',tier:12,name:'Ruh İmparatoriçesi Çanı',icon:'spi_silah_t12.webp',model:'assets/silah/spi_t12.glb',price:1500000},
 {cls:'spi',type:'zirh',tier:13,name:'Ay Tanrıçası Zırhı',icon:'spi_zirh_t13.webp',model:'assets/armor/spi_armor_t13.glb',price:2550000,headMin:1.39,glove:0x1c1830},
 {cls:'spi',type:'silah',tier:13,name:'Eclips, Ay Tutulması Çanı',icon:'spi_silah_t13.webp',model:'assets/silah/spi_t13.glb',price:3000000},
 {cls:'nin',type:'silah',tier:0,name:'Gölge Çırağı Hançeri',icon:'nin_silah_t0.webp',price:300},
 {cls:'nin',type:'silah',tier:0,name:'Gölge Çırağı Yayı',icon:'nin_yay_t0.webp',price:300,yay:1},
 {cls:'nin',type:'silah',tier:1,name:'Kurt Dişi Hançeri',icon:'nin_silah_t1.webp',price:1500},
 {cls:'nin',type:'silah',tier:1,name:'Kurt Dişi Yayı',icon:'nin_yay_t1.webp',price:1500,yay:1},
 {cls:'nin',type:'silah',tier:2,name:'Akrep Hançeri',icon:'nin_silah_t2.webp',price:6000},
 {cls:'nin',type:'silah',tier:2,name:'Akrep Yayı',icon:'nin_yay_t2.webp',price:6000,yay:1},
 {cls:'nin',type:'silah',tier:3,name:'Ay Hilali Hançeri',icon:'nin_silah_t3.webp',price:20000},
 {cls:'nin',type:'silah',tier:3,name:'Ay Hilali Yayı',icon:'nin_yay_t3.webp',price:20000,yay:1},
 {cls:'nin',type:'silah',tier:4,name:'Zehirli Diş Hançeri',icon:'nin_silah_t4.webp',price:45000},
 {cls:'nin',type:'silah',tier:4,name:'Zehirli Diş Yayı',icon:'nin_yay_t4.webp',price:45000,yay:1},
 {cls:'nin',type:'silah',tier:5,name:'Gölge Kanadı Hançeri',icon:'nin_silah_t5.webp',price:85000},
 {cls:'nin',type:'silah',tier:5,name:'Gölge Kanadı Yayı',icon:'nin_yay_t5.webp',price:85000,yay:1},
 {cls:'nin',type:'silah',tier:6,name:'Kanlı Hilal Hançeri',icon:'nin_silah_t6.webp',price:140000},
 {cls:'nin',type:'silah',tier:6,name:'Kanlı Hilal Yayı',icon:'nin_yay_t6.webp',price:140000,yay:1},
 {cls:'nin',type:'silah',tier:7,name:'Fırtına Pençesi Hançeri',icon:'nin_silah_t7.webp',price:210000},
 {cls:'nin',type:'silah',tier:7,name:'Fırtına Pençesi Yayı',icon:'nin_yay_t7.webp',price:210000,yay:1},
 {cls:'nin',type:'silah',tier:8,name:'Altın Muhafız Hançeri',icon:'nin_silah_t8.webp',price:310000},
 {cls:'nin',type:'silah',tier:8,name:'Altın Muhafız Yayı',icon:'nin_yay_t8.webp',price:310000,yay:1},
 {cls:'nin',type:'silah',tier:9,name:'Cehennem Dişi Hançeri',icon:'nin_silah_t9.webp',price:450000},
 {cls:'nin',type:'silah',tier:9,name:'Cehennem Dişi Yayı',icon:'nin_yay_t9.webp',price:450000,yay:1},
 {cls:'nin',type:'silah',tier:10,name:'Karanlık Hükümdar Hançeri',icon:'nin_silah_t10.webp',price:650000},
 {cls:'nin',type:'silah',tier:10,name:'Karanlık Hükümdar Yayı',icon:'nin_yay_t10.webp',price:650000,yay:1},
 {cls:'nin',type:'silah',tier:11,name:'Göksel Pençe Hançeri',icon:'nin_silah_t11.webp',price:900000},
 {cls:'nin',type:'silah',tier:11,name:'Göksel Pençe Yayı',icon:'nin_yay_t11.webp',price:900000,yay:1},
 {cls:'nin',type:'silah',tier:12,name:'Ejderha İmparatoru Hançeri',icon:'nin_silah_t12.webp',price:1500000},
 {cls:'nin',type:'silah',tier:12,name:'Ejderha İmparatoru Yayı',icon:'nin_yay_t12.webp',price:1500000,yay:1},
 {cls:'nin',type:'silah',tier:13,name:'Kadim Kor Hükümdarı Hançeri',icon:'nin_silah_t13.webp',price:3000000},
 {cls:'nin',type:'silah',tier:13,name:'Kadim Kor Hükümdarı Yayı',icon:'nin_yay_t13.webp',price:3000000,yay:1},
 {cls:'nin',type:'zirh',tier:0,name:'Gölge Çırağı Zırhı',icon:'nin_zirh_t0.webp',model:'assets/armor/nin_armor_t0.glb',price:240,headMin:1.492},
 {cls:'nin',type:'zirh',tier:1,name:'Kurt Dişi Zırhı',icon:'nin_zirh_t1.webp',model:'assets/armor/nin_armor_t1.glb',price:1400,headMin:1.492},
 {cls:'nin',type:'zirh',tier:2,name:'Akrep Zırhı',icon:'nin_zirh_t2.webp',model:'assets/armor/nin_armor_t2.glb',price:5200,headMin:1.492},
 {cls:'nin',type:'zirh',tier:3,name:'Ay Hilali Zırhı',icon:'nin_zirh_t3.webp',model:'assets/armor/nin_armor_t3.glb',price:17000,headMin:1.492},
 {cls:'nin',type:'zirh',tier:4,name:'Zehirli Diş Zırhı',icon:'nin_zirh_t4.webp',model:'assets/armor/nin_armor_t4.glb',price:38250,headMin:1.492},
 {cls:'nin',type:'zirh',tier:5,name:'Gölge Kanadı Zırhı',icon:'nin_zirh_t5.webp',model:'assets/armor/nin_armor_t5.glb',price:72250,headMin:1.492},
 {cls:'nin',type:'zirh',tier:6,name:'Kanlı Hilal Zırhı',icon:'nin_zirh_t6.webp',model:'assets/armor/nin_armor_t6.glb',price:119000,headMin:1.492},
 {cls:'nin',type:'zirh',tier:7,name:'Fırtına Pençesi Zırhı',icon:'nin_zirh_t7.webp',model:'assets/armor/nin_armor_t7.glb',price:178500,headMin:1.492},
 {cls:'nin',type:'zirh',tier:8,name:'Altın Muhafız Zırhı',icon:'nin_zirh_t8.webp',model:'assets/armor/nin_armor_t8.glb',price:263500,headMin:1.492},
 {cls:'nin',type:'zirh',tier:9,name:'Cehennem Dişi Zırhı',icon:'nin_zirh_t9.webp',model:'assets/armor/nin_armor_t9.glb',price:382500,headMin:1.492},
 {cls:'nin',type:'zirh',tier:10,name:'Karanlık Hükümdar Zırhı',icon:'nin_zirh_t10.webp',model:'assets/armor/nin_armor_t10.glb',price:552500,headMin:1.492},
 {cls:'nin',type:'zirh',tier:11,name:'Göksel Pençe Zırhı',icon:'nin_zirh_t11.webp',model:'assets/armor/nin_armor_t11.glb',price:765000,headMin:1.492},
 {cls:'nin',type:'zirh',tier:12,name:'Ejderha İmparatoru Zırhı',icon:'nin_zirh_t12.webp',model:'assets/armor/nin_armor_t12.glb',price:1275000,headMin:1.492},
 {cls:'nin',type:'zirh',tier:13,name:'Kadim Kor Hükümdarı Zırhı',icon:'nin_zirh_t13.webp',model:'assets/armor/nin_armor_t13.glb',price:2550000,headMin:1.492},
 // Zihinsel Savaşçı'nın çift el silahları: yay:1 sınıfın ikinci silah ailesidir. Fiyatlar aynı kademedeki kılıçla eşittir.
 {cls:'war',type:'silah',tier:0,name:'Acemi Kargısı',icon:'war_cift_t0.webp',price:300,yay:1},
 {cls:'war',type:'silah',tier:1,name:'Kır Demiri',icon:'war_cift_t1.webp',price:1500,yay:1},
 {cls:'war',type:'silah',tier:2,name:'Bozkır Dişi',icon:'war_cift_t2.webp',price:6000,yay:1},
 {cls:'war',type:'silah',tier:3,name:'Kara Nöbet',icon:'war_cift_t3.webp',price:20000,yay:1},
 {cls:'war',type:'silah',tier:4,name:'Kurt Kıran',icon:'war_cift_t4.webp',price:45000,yay:1},
 {cls:'war',type:'silah',tier:5,name:'Kızıl Hilal',icon:'war_cift_t5.webp',price:85000,yay:1},
 {cls:'war',type:'silah',tier:6,name:'Gece Yaran',icon:'war_cift_t6.webp',price:140000,yay:1},
 {cls:'war',type:'silah',tier:7,name:'Fırtına Dişi',icon:'war_cift_t7.webp',price:210000,yay:1},
 {cls:'war',type:'silah',tier:8,name:'Altın Hüküm',icon:'war_cift_t8.webp',price:310000,yay:1},
 {cls:'war',type:'silah',tier:9,name:'Ejder Ocağı',icon:'war_cift_t9.webp',price:450000,yay:1},
 {cls:'war',type:'silah',tier:10,name:'Ay Demiri',icon:'war_cift_t10.webp',price:650000,yay:1},
 {cls:'war',type:'silah',tier:11,name:'Gök Muhafızı',icon:'war_cift_t11.webp',price:900000,yay:1},
 {cls:'war',type:'silah',tier:12,name:'Kıyamet Baltası',icon:'war_cift_t12.webp',price:1500000,yay:1},
 {cls:'war',type:'silah',tier:13,name:'Kor İmparatoru',icon:'war_cift_t13.webp',price:3000000,yay:1},
 // Büyülü Silah Ustası'nın tek el kılıçları: Savaşçı'nın kılıç modellerini kullanır, büyülü yüzeyi beceri verir.
 {cls:'mag',type:'silah',tier:0,name:'Karanlık Çırak Kılıcı',icon:'war_sword_lv01.png',price:300,yay:1},
 {cls:'mag',type:'silah',tier:1,name:'Gölge Mührü Kılıcı',icon:'war_silah_t1.webp',price:1500,yay:1},
 {cls:'mag',type:'silah',tier:2,name:'Kor Damarı',icon:'war_silah_t2.webp',price:6000,yay:1},
 {cls:'mag',type:'silah',tier:3,name:'Ruh Yazan',icon:'war_silah_t3.webp',price:20000,yay:1},
 {cls:'mag',type:'silah',tier:4,name:'Kara Yemin',icon:'war_silah_t4.webp',price:45000,yay:1},
 {cls:'mag',type:'silah',tier:5,name:'Gece Mührü',icon:'war_silah_t5.webp',price:85000,yay:1},
 {cls:'mag',type:'silah',tier:6,name:'Pas Büyüsü',icon:'war_silah_t6.webp',price:140000,yay:1},
 {cls:'mag',type:'silah',tier:7,name:'Ayaz Sır',icon:'war_silah_t7.webp',price:210000,yay:1},
 {cls:'mag',type:'silah',tier:8,name:'Kan Mührü',icon:'war_silah_t8.webp',price:310000,yay:1},
 {cls:'mag',type:'silah',tier:9,name:'Hüküm Yazıtı',icon:'war_silah_t9.webp',price:450000,yay:1},
 {cls:'mag',type:'silah',tier:10,name:'Kış Sırrı',icon:'war_silah_t10.webp',price:650000,yay:1},
 {cls:'mag',type:'silah',tier:11,name:'Fırtına Mührü',icon:'war_silah_t11.webp',price:900000,yay:1},
 {cls:'mag',type:'silah',tier:12,name:'Ejder Sırrı',icon:'war_silah_t12.webp',price:1500000,yay:1},
 {cls:'mag',type:'silah',tier:13,name:'Son Mühür',icon:'war_silah_t13.webp',price:3000000,yay:1}
]);
function kdGearDefinition(it,c=P.cls){if(!it||it.rod)return null;return KD_GEAR_MODELS.find(d=>d.cls===(it.gearClass||c)&&d.type===it.type&&d.tier===it.tier&&!!d.yay===!!it.yay)||null}
function kdGearName(it,c=P.cls){return it.rod?BLK_OLTA[Math.max(0,Math.min(9,it.plus|0))]:kdGearDefinition(it,c)?.name||TYPES[it.type].tiers[it.tier]}
function kdGearAllowed(it,c=P.cls,lvl=P.lvl){return !it||(it.type==='kanat'||(lvl??1)>=(KD_TIER_LV[it.tier|0]||1)||!['silah','zirh','kask','kalkan','kolye','bilezik','ayak'].includes(it.type))&&(!it.gearClass||it.gearClass===c)}
function kdTagClassGear(p){for(const it of [...Object.values(p.eq||{}),...(p.inv||[]),...(p.depot||[])])if(it&&!it.gearClass&&kdGearDefinition(it,p.cls))it.gearClass=p.cls;}
function kdGearArt(name){return '<img src="assets/ui/'+name+'" alt="" draggable="false" style="width:100%;height:100%;object-fit:contain;pointer-events:none">'}
/* Kor Diyar — özgün eşya ikonları, görsel çanta ve NPC marketi. */
const kdPotIcons={hp_m:1,hp_l:2,mp_s:3,mp_l:4,swift:5,fury:6,iron:7,wis:8,luckg:9,hunt:10,ward:11,town:12,tele:13};
const kdMatIcons={change:31,add:31,protect:32,luck:32,upstone:33,claw:34,hide:35,bone:34,shade:30,frost:30};
const kdGearIcons={silah:[18,36,19,37,38],zirh:[39,40,24,41,41],kask:[42,25,43,43,43],ayak:[44,45,26,26,26],kolye:[46,46,27,47,47],kalkan:[29,29,29,29,29],yuzuk:[28,28,28,28,28]};
function kdSprite(n){n=Number.isInteger(n)&&n>=0&&n<52?n:30;const second=n>=36,m=second?4:6,i=second?n-36:n,c=i%m,r=Math.floor(i/m);return '<span class="kd-icon'+(second?' kd-icon2':'')+'" aria-hidden="true" style="--kx:'+c*100/(m-1)+'%;--ky:'+r*100/(m-1)+'%;display:block;background-image:url(assets/ui/items-atlas'+(second?'2':'')+'.webp);background-size:'+m*100+'% '+m*100+'%;background-position:var(--kx) var(--ky);background-repeat:no-repeat"></span>'}
// Simge de artıyla canlanır: +0 soluk, +9 parlak.
function kdPlusLook(p){const u=Math.max(0,Math.min(9,p|0))/9;return '--kd-sat:'+(.55+.95*u**.9).toFixed(2)+';--kd-par:'+(.86+.36*u).toFixed(2)}
function kdItemIcon(it){const h=kdItemArt(it);return ['kanat','silah','zirh'].includes(it.type)?h:'<span class="kd-arti'+((it.plus|0)>=7?' yildiz':'')+'" style="'+kdPlusLook(it.plus)+'">'+h+'</span>'}
function kdItemArt(it){if(it.rod)return blkResim('olta_'+Math.max(0,Math.min(9,it.plus|0)));if(['kask','kalkan','kolye','bilezik','ayak'].includes(it.type))return kdGearArt('ic_'+it.type+'_t'+Math.max(0,Math.min(9,it.tier|0))+'.webp');const model=kdGearDefinition(it);if(model?.icon)return kdGearArt(model.icon);if(it.type==='silah'&&(it.gearClass||P.cls)==='spi')return kdGearArt('spi_bell.svg');if(it.type==='kanat')return '<img src="assets/meshy/wing_icon_'+it.tier+'.png" alt="" draggable="false" style="width:100%;height:100%;object-fit:contain;pointer-events:none">';if(it.type==='silah'&&P.cls==='spi')return '<img src="assets/ui/spi_bell.svg" alt="" draggable="false" style="width:100%;height:100%;object-fit:contain;pointer-events:none">';if(it.type==='silah'&&kdIsBowClass()&&it.tier===0)return '<img src="assets/ui/asn_bow_lv01.png" alt="" draggable="false" style="width:100%;height:100%;object-fit:contain;pointer-events:none">';const icons=kdGearIcons[it.type];if(icons)return kdSprite(icons[it.tier]??icons[0]);return '<span class="kd-type-mark">'+esc(({eldiven:'EL',kupe:'KÜ',kemer:'KE',pelerin:'PE'})[it.type]||'EŞ')+'</span>'}
function kdMatIcon(id){if(id==='pazar')return '<svg viewBox="0 0 40 40" width="32" height="32" aria-hidden="true"><path fill="#732525" stroke="#ffc562" d="M4 13L20 5L36 13V30L20 37L4 30Z"/><path fill="#bb4330" d="M5 14L19 21V35L5 29Z"/><path stroke="#eab352" stroke-width="3" fill="none" d="M12 9L28 17V33M28 9L12 17V33M4 13L20 21L36 13"/><path stroke="#fff0af" stroke-width="2" d="M23 24a4 4 0 1 1-2-2" fill="#342014"/></svg>';const m=MATDEF[id]||{};if(m.gem)return kdGemArt(kdGemOf(id));if(m.img)return kdGearArt(m.img);return kdSprite(m.pot?kdPotIcons[m.pot]??0:m.chest?17:m.grand?33:m.book!==undefined?14:m.scroll?13:kdMatIcons[id]??30)}
function kdCryIcon(id){return kdSprite(({fire:48,ice:49,bolt:50,earth:51,soul:31,shadow:30})[id.split('_')[0]]??30)}
function kdRewardIcon(d){return d.kind==='item'?kdItemIcon(d.it):d.kind==='pot'?kdSprite(0):d.kind==='cry'?kdCryIcon(d.id):kdMatIcon(d.id)}
for(const [k,n] of Object.entries({hp_m:'Can İksiri (Orta)',hp_l:'Can İksiri (Büyük)',mp_s:'SP İksiri (Küçük)',mp_l:'SP İksiri (Büyük)'})){POT_DEF[k].n=n;MATDEF['pot_'+k].n=n}
let kdSelected=null,kdShopTab='al',kdShopQty=1;
const kdHp={id:'hp',name:'Can İksiri (Küçük)',desc:'Canın %35’ini yeniler. Kısayol çubuğuna sürüklenebilir.',color:'#ff8989',art:()=>kdSprite(0),action:'İç',group:'pot'};
function kdStacks(state=P){return [
 {...kdHp,count:state.pot||0},
 ...Object.entries(state.mats||{}).filter(([id,q])=>q>0&&MATDEF[id]).map(([id,count])=>{const m=MATDEF[id];return{id,count,name:m.n,desc:m.d,color:m.c,art:()=>kdMatIcon(id),action:m.act?m.act:m.chest?'Aç':m.grand?'Kullan':m.book!==undefined||m.scroll?'Oku':m.pot?'Kullan':'',group:m.group||(m.pot&&!POT_DEF[m.pot]?.scroll?'pot':'loot')}}),
 ...Object.entries(state.cry||{}).filter(([id,q])=>q>0&&CRY[id.split('_')[0]]).map(([id,count])=>({id:'cry:'+id,count,name:cryName(id),desc:'Simyacıda takılabilir veya birleştirilebilir.',color:CRY[id.split('_')[0]].c,art:()=>kdCryIcon(id),action:'',group:'loot'}))
 ].filter(x=>x.count>0)}
const kdTabs=(tabs,current,key)=>'<div class="kd-tabs">'+tabs.map(([id,n])=>'<button type="button" class="kd-tab '+(id===current?'on':'')+'" data-kd-'+key+'="'+id+'" aria-pressed="'+(id===current)+'">'+n+'</button>').join('')+'</div>';
function kdStackDetail(st){if(!st)return '<div class="kd-empty">Bir eşya seçerek açıklamasını görebilirsin.</div>';return '<div class="kd-detail"><div class="kd-tile">'+st.art()+'</div><div><b style="color:'+st.color+'">'+esc(st.name)+'</b><small>'+esc(st.desc||'')+' · '+fmt(st.count)+' adet</small></div>'+(st.action?'<button class="mb sm" '+(st.id==='hp'?'data-kd-hp-use':'data-use="'+esc(st.id)+'"')+'>'+st.action+'</button>':'')+(typeof kdGemOf==='function'&&kdGemOf(st.id)?.p<4&&st.count>=3?'<button class="mb sm" data-kd-gem-merge="'+st.id+'">3’ünü birleştir</button>':'')+'</div>'}
const KD_PAGE_SIZE=50,KD_BAG_COLUMNS=5,KD_BAG_PAGES=4;let kdBagPage=0;
function kdHotDrink(id){return id==='hp'||typeof id==='string'&&!!(MATDEF[id]?.mount||MATDEF[id]?.pet)||(typeof id==='string'&&id.startsWith('pot_')&&!!POT_DEF[id.slice(4)]&&!POT_DEF[id.slice(4)].scroll)}
function kdCellSpan(it){return it.rod||it.type==='silah'?3:it.type==='zirh'?2:1}
// Vertical packing keeps the original inventory index for drag, tooltip and equip.
function kdPackCells(entries,columns=KD_BAG_COLUMNS,page=KD_PAGE_SIZE){
 const cells=[];
 for(const e of entries){
  const span=e.it?kdCellSpan(e.it):1;
  let i=0;
  while(cells[i]||i%page+(span-1)*columns>=page||span>1&&cells[i+columns]||span>2&&cells[i+2*columns])i++;
  cells[i]={...e,span};
  for(let r=1;r<span;r++)cells[i+r*columns]=true
 }
 return cells
}
function kdBagEntries(){
 const fish=typeof blkYiginlar==='function'?blkYiginlar():[];
 return [...P.inv.map((it,i)=>({it,i})),...kdStacks().concat(fish).map(st=>({st}))];
}
function kdUpdateBagDetail(){
 const it=typeof getSel==='function'?getSel():null,st=kdStBul(kdSelected);
 $('#mats').innerHTML=st?kdStackDetail(st):it?'<div class="kd-detail"><div class="kd-tile">'+kdItemIcon(it)+'</div><div><b>'+esc(itemName(it))+'</b><small>'+esc(TYPES[it.type].sl)+' +'+fmt(itemStat(it))+' · '+esc(rarOf(it).n)+'</small></div>'+(['silah','zirh'].includes(it.type)?'<div class="kd-yuva">'+[0,1,2].map(j=>{const g=kdGemOf(it.s?.[j]);return g?'<button type="button" data-kd-gem-out="'+j+'" title="'+esc(kdGemName(g))+': '+esc(kdGemEffect(g))+' · Tıkla: sök">'+kdGemArt(g)+'</button>':'<i title="Boş taş yuvası"></i>'}).join('')+'</div>':'')+'</div>':'';
 const actions=$('#invAct');if(actions.querySelectorAll)for(const b of actions.querySelectorAll('button'))b.disabled=!it;
}
function kdSelectVisual(){if(typeof document.querySelectorAll==='function')for(const el of document.querySelectorAll('#wInv [data-eq],#wInv [data-i],#wInv [data-kd-stack]')){const d=el.dataset;el.classList.toggle('sel',d.eq?isSel('eq',d.eq):d.i!==undefined?isSel('inv',+d.i):false);el.classList.toggle('on',d.kdStack===kdSelected&&!!kdSelected)}kdUpdateBagDetail()}
const KD_EQUIP_LABEL={silah:'Silah',zirh:'Zırh',kask:'Miğfer',ayak:'Ayakkabı',bilezik:'Bilezik',kolye:'Kolye',kalkan:'Kalkan',eldiven:'Eldiven',kupe:'Küpe',yuzuk:'Yüzük',kemer:'Kemer',kanat:'Kanat'};
// Yuvalar vücuttaki yerlerinde durur; ince çizgiler yanlardaki yuvaları ait oldukları noktaya bağlar.
const KD_EQ_LINES='<svg class="kd-eq-cizgi" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M26 20H35L43.5 24M74 20H65L52 23M26 54H33L38 53M74 54H67L62 53M26 86H31L37.5 50"/></svg>';
function kdEquipCabinet(){const on=typeof pet!=='undefined'&&pet&&PETS[pet.id]?.tur?pet:null;return '<div class="kd-eq-grid kd-eq-beden"><img class="kd-eq-siluet" src="assets/ui/siluet_'+(KD_PLAYABLE_CLASSES.includes(P.cls)?P.cls:'war')+'.webp" alt="" draggable="false">'+KD_EQ_LINES+SLOTS.map(slot=>{
 const it=P.eq[slot],name=KD_EQUIP_LABEL[slot]||TYPES[slot].n||slot;return '<button type="button" class="kd-eq-cell '+(it?'kd-equipped ':'')+(typeof isSel==='function'&&isSel('eq',slot)?'sel':'')+'" data-eq="'+slot+'" draggable="'+!!it+'" aria-label="'+esc(name+(it?': '+itemName(it):' yuvası boş'))+'"><span class="kd-eq-icon">'+(it?kdItemIcon(it)+(it.type==='kanat'?'':'<span class="kd-count">+'+(it.plus||0)+'</span>'):'<span class="kd-ghost">'+kdItemIcon({type:slot,tier:slot==='kanat'?0:1,plus:0,b:[],gearClass:P.cls})+'</span>')+'</span></button>'}).join('')+
 '<button type="button" class="kd-eq-cell kd-eq-pet '+(on?'kd-equipped':'')+'" data-w="wPet" title="Pet (P)" aria-label="Pet penceresi"><span class="kd-eq-icon">'+(on?kdGearArt('ic_pet_'+on.id+'.webp')+'<span class="kd-count">'+on.lvl+'</span>':'<span class="kd-ghost">'+kdGearArt('ic_pet_tilki.webp')+'</span>')+'</span></button></div>'}
renderInv=function(){
 const bd=$('#wInv .bd'),eq=$('#eqs'),grid=$('#grid');let nav=$('#kdBagNav');if(!nav){nav=document.createElement('div');nav.id='kdBagNav';grid.before(nav)}
 // Keep equipped slots independent from the bag grid.
 eq.innerHTML=kdEquipCabinet();
 const list=kdPackCells(kdBagEntries());
 kdBagPage=Math.max(0,Math.min(kdBagPage,KD_BAG_PAGES-1));
 // Existing saves can have more than 200 occupied cells. Keep the tail accessible on page four.
 const extra=kdBagPage===KD_BAG_PAGES-1?Math.max(0,list.length-KD_BAG_PAGES*KD_PAGE_SIZE):0;
 const count=KD_PAGE_SIZE+Math.ceil(extra/KD_BAG_COLUMNS)*KD_BAG_COLUMNS;
 nav.innerHTML='<div class="kd-bag-head"><button class="kd-tab" data-bazaar="open" type="button">Oyuncu Pazarı</button><span>'+(extra?'Devamı aşağıda ↓':P.inv.length+'/'+INV_N+' ekipman')+'</span></div><div class="kd-page-tabs" aria-label="Envanter sayfaları">'+Array.from({length:KD_BAG_PAGES},(_,i)=>'<button type="button" class="kd-tab '+(kdBagPage===i?'on':'')+'" data-kd-page="'+i+'" aria-pressed="'+(kdBagPage===i)+'">'+(i+1)+'</button>').join('')+'</div>';
 if(!extra)grid.scrollTop=0;
 grid.innerHTML=Array.from({length:count},(_,j)=>{const e=list[kdBagPage*KD_PAGE_SIZE+j];if(e===true)return '';if(!e)return '<div class="kd-bag-cell kd-blank" aria-hidden="true"></div>';
 if(e.it){const it=e.it;return '<button style="grid-row:span '+e.span+'" class="slot kd-bag-cell kd-span'+e.span+(it.rod||it.gearClass==='spi'?' kd-straight ':' ') +(typeof isSel==='function'&&isSel('inv',e.i)?'sel':'')+'" data-i="'+e.i+'" draggable="true" aria-label="'+esc(itemName(it))+'">'+kdItemIcon(it)+(it.type==='kanat'?'':'<span class="kd-count">+'+(it.plus||0)+'</span>')+'</button>'}
 const st=e.st;return '<button class="kd-bag-cell kd-tile '+(kdSelected===st.id?'on':'')+'" data-kd-stack="'+esc(st.id)+'" draggable="'+(st.group!=='beast')+'" aria-label="'+esc(st.name)+' · '+fmt(st.count)+'">'+st.art()+(st.group==='beast'?'':'<span class="kd-count">'+fmt(st.count)+'</span>')+'</button>'}).join('');
 $('#kdBagMoney').innerHTML='<span class="kd-coin" aria-hidden="true">✦</span><span>Akçe</span><b>'+fmt(P.gold)+'</b>';{const m=$('#kdBagMoney');if(m.dataset)m.dataset.kdAkce='';m.draggable=P.gold>0;m.title='Ticarette karşı tarafa vermek için sürükle';m.onclick=()=>{if(typeof kdTrade!=='undefined'&&kdTrade)kdAkceSor()}}
 if(kdSelected&&!kdStBul(kdSelected))kdSelected=null;kdUpdateBagDetail();
};
let kdGearDrag=null;
function kdEquipDrop(it,slot){
 if(!it||dead||!kdGearAllowed(it)||it.type!==slot||!SLOTS.includes(slot))return false;
 const i=P.inv.indexOf(it);if(i<0)return false;
 sel={src:'inv',i};equipSel();return P.eq[slot]===it;
}
document.addEventListener('dragstart',e=>{const el=e.target.closest('#wInv [data-i],#wInv [data-eq]');if(!el)return;const d=el.dataset,it=d.eq?P.eq[d.eq]:P.inv[+d.i];if(!it)return;kdGearDrag={it,slot:d.eq||null};e.dataTransfer.setData('application/x-kor-equipment',it.type);e.dataTransfer.setData('text/plain','Kor Diyar ekipman');e.dataTransfer.effectAllowed='move'});
document.addEventListener('dragover',e=>{if(!kdGearDrag)return;const el=e.target.closest('#wInv [data-eq]'),bag=e.target.closest('#wInv #grid');if(el&&!kdGearDrag.slot&&el.dataset.eq===kdGearDrag.it.type||bag&&kdGearDrag.slot){e.preventDefault();e.dataTransfer.dropEffect='move';if(el)el.classList.add('kd-eq-drop')}});
document.addEventListener('dragleave',e=>{const el=e.target.closest('#wInv [data-eq]');if(el&&!el.contains(e.relatedTarget))el.classList.remove('kd-eq-drop')});
document.addEventListener('drop',e=>{if(!kdGearDrag)return;const el=e.target.closest('#wInv [data-eq]'),bag=e.target.closest('#wInv #grid'),d=kdGearDrag;kdGearDrag=null;if(el){el.classList.remove('kd-eq-drop');if(!d.slot&&el.dataset.eq===d.it.type){e.preventDefault();kdEquipDrop(d.it,el.dataset.eq)}}else if(bag&&d.slot&&P.eq[d.slot]===d.it&&!dead){e.preventDefault();sel={src:'eq',slot:d.slot};equipSel()}});
document.addEventListener('dragend',()=>{kdGearDrag=null;if(document.querySelectorAll)for(const el of document.querySelectorAll('.kd-eq-drop'))el.classList.remove('kd-eq-drop')});
const KD_KEYS=['1','2','3','4','5','6','7','8','Q'];
function kdValidQuick(a){return !!a&&(a.kind==='skill'&&Number.isInteger(a.id)&&a.id>=0&&a.id<8||a.kind==='olta'||a.kind==='pot'&&kdHotDrink(a.id))}
function kdQuickSlots(){
 if(!Array.isArray(P.quickSlots))P.quickSlots=KD_KEYS.map((_,i)=>i<(P.cls==='mag'?6:5)?{kind:'skill',id:P.cls==='mag'&&typeof KD_ACT_SIRA!=='undefined'?KD_ACT_SIRA.mag_element[i]:P.cls==='war'&&typeof KD_ACT_SIRA!=='undefined'?KD_ACT_SIRA.war_yikim[i]:i}:i===8?{kind:'pot',id:'hp'}:null);
 if(P.quickSlots.length!==KD_KEYS.length||P.quickSlots.some(a=>a!==null&&!kdValidQuick(a)))P.quickSlots=KD_KEYS.map((_,i)=>kdValidQuick(P.quickSlots[i])?P.quickSlots[i]:null);
 if(P.cls==='mag'&&!P.kdAtesQuick&&typeof SPECS!=='undefined'&&SPECS.mag_element.act[5]){if(!P.quickSlots.some(a=>a?.kind==='skill'&&a.id===5)){const i=P.quickSlots.findIndex((a,i)=>i<8&&a===null);if(i>=0)P.quickSlots[i]={kind:'skill',id:5}}P.kdAtesQuick=1}
 if(!P.kdAuraQuick){if(!P.quickSlots.some(a=>a?.kind==='skill'&&a.id===4)){const i=P.quickSlots.findIndex((a,i)=>i<8&&a===null);if(i>=0)P.quickSlots[i]={kind:'skill',id:4}}P.kdAuraQuick=1}
 return P.quickSlots;
}
function kdQuickCount(id){return id==='hp'?P.pot||0:P.mats[id]||0}
function kdQuickAssign(index,a,from=null){
 if(!Number.isInteger(index)||index<0||index>=KD_KEYS.length||a!==null&&!kdValidQuick(a))return false;
 const q=kdQuickSlots();
 if(from!==null){if(!Number.isInteger(from)||from<0||from>=q.length||!q[from]||from===index)return false;const old=q[index];q[index]=q[from];q[from]=old}
 else q[index]=a?{kind:a.kind,id:a.id}:null;
 save();renderHot();return true
}
function kdQuickUse(index){
 if(!started||dead)return false;const a=kdQuickSlots()[index];if(!a)return false;
 if(a.kind==='skill'){skill(a.id);return true}if(a.kind==='olta')return blkHizli();
 if(!kdQuickCount(a.id)){log('Bu eşya çantanda yok.','#ff8a70');return false}
 return a.id==='hp'?potion():a.id.startsWith('pot_')?usePot(a.id.slice(4)):(useMat(a.id),true);
}
function kdRenderQuick(){
 const skills=SKILLS(),q=kdQuickSlots();
 $('#kslots').innerHTML='<div class="k-slot basic" data-sk="b" title="Normal saldırı"><i class="sk-ic" style="'+icoPos('basic')+'"></i><b class="k-key">Boşluk</b><s class="k-cd"></s></div>'+q.map((a,i)=>{
 const s=a?.kind==='skill'?skills[a.id]:null,pot=a?.kind==='pot',lock=a?.kind==='skill'&&(!s||!skOpen(a.id)),name=pot?(a.id==='hp'?kdHp.name:MATDEF[a.id]?.n):a?.kind==='olta'?'Olta: tak / çıkar':s?.n,rank=s?skLv(a.id):0;
 const art=a?.kind==='olta'?blkResim('olta_'+Math.max(0,...blkOltaSay().map(i=>i.plus|0))):pot?(a.id==='hp'?kdSprite(0):kdMatIcon(a.id)):s?'<i class="sk-ic" style="'+icoPos(s.ic,46,rank)+'"></i>':'';
 return '<div class="k-slot kd-quick '+(lock?'lock ':'')+(pot?'kd-quick-pot':'')+kdRankClass(rank)+'" data-qslot="'+i+'" draggable="'+!!a+'" role="button" tabindex="0" title="'+esc(s?.t==='ay'&&!lock?kdAyBilgi(a.id,true):s?.t==='bs'&&!lock?kdBsBilgi(a.id,true):name||'Boş kısayol')+' · Sürükleyerek değiştir, sağ tıkla kaldır">'+art+kdRankBadge(rank)+'<b class="k-key">'+KD_KEYS[i]+'</b><s class="k-cd"></s><u class="k-cdt"></u><u class="k-cnt">'+(pot?fmt(kdQuickCount(a.id)):'')+'</u></div>'}).join('');
}
function kdTickQuick(){
 const els=$('#kslots').children;if(els[0])els[0].style.setProperty('--cd',atkCd>0?atkCd/atkInterval()*100:0);
 kdQuickSlots().forEach((a,i)=>{const el=els[i+1];if(!el)return;const pot=a?.kind==='pot',s=a?.kind==='skill'?SKILLS()[a.id]:null;const cd=s?Math.max(0,cds[a.id]||0):pot?Math.max(0,potCd,pcd2):0;
 el.style.setProperty('--cd',Math.max(0,Math.min(100,100*cd/(s?Math.max(.1,skStat(a.id).cd):1))));
 el.querySelector('.k-cdt').textContent=cd?(cd>=1?Math.ceil(cd):cd.toFixed(1)):'';
 el.querySelector('.k-cnt').textContent=pot?fmt(kdQuickCount(a.id)):'';
 el.classList.toggle('nomp',!!s&&skOpen(a.id)&&P.mp<skStat(a.id).mp);
 el.classList.toggle('kd-empty-pot',!!pot&&!kdQuickCount(a.id))});
}
let kdDragQuick=null;
document.addEventListener('dragstart',e=>{const el=e.target.closest('[data-kd-skill],[data-kd-stack],[data-qslot]');if(!el||/^gem_/.test(el.dataset.kdStack||''))return;const d=el.dataset;
 let a=null,from=null;if(d.kdSkill!==undefined&&skOpen(+d.kdSkill))a={kind:'skill',id:+d.kdSkill};else if(d.kdStack&&kdHotDrink(d.kdStack))a={kind:'pot',id:d.kdStack};else if(d.qslot!==undefined){from=+d.qslot;a=kdQuickSlots()[from]}
 if(!kdValidQuick(a)){if(!d.kdStack)e.preventDefault();return}kdDragQuick={a,from};e.dataTransfer.setData('application/x-kor-quick',JSON.stringify(kdDragQuick));e.dataTransfer.setData('text/plain','Kor Diyar kısayol');e.dataTransfer.effectAllowed=from===null?'copy':'move';
});
document.addEventListener('dragover',e=>{const el=e.target.closest('[data-qslot]');if(!el||!kdDragQuick)return;e.preventDefault();el.classList.add('kd-drop-active');e.dataTransfer.dropEffect=kdDragQuick.from===null?'copy':'move'});
document.addEventListener('dragleave',e=>{const el=e.target.closest('[data-qslot]');if(el&&!el.contains(e.relatedTarget))el.classList.remove('kd-drop-active')});
document.addEventListener('drop',e=>{const el=e.target.closest('[data-qslot]');if(!el||!kdDragQuick)return;e.preventDefault();e.stopPropagation();const d=kdDragQuick;kdDragQuick=null;kdQuickAssign(+el.dataset.qslot,d.a,d.from)});
document.addEventListener('dragend',()=>{kdDragQuick=null;if(document.querySelectorAll)for(const el of document.querySelectorAll('.kd-drop-active'))el.classList.remove('kd-drop-active')});
document.addEventListener('contextmenu',e=>{const el=e.target.closest('[data-qslot]');if(el){e.preventDefault();kdQuickAssign(+el.dataset.qslot,null)}});
document.addEventListener('dblclick',e=>{const el=e.target.closest('[data-kd-stack]');if(!el||e.button!==0)return;const id=el.dataset.kdStack,st=kdStBul(id);if(!st?.action)return;if(id==='hp')potion();else useMat(id)});
/* ---- Dükkân: on sütunlu kareli tezgâh. Zırhçı zırh ve takı, silahçı silah, tüccar iksir, binek ve kanat satar. ---- */
const KD_SHOP_PRICE=[300,1500,6000,20000,45000,85000,140000,210000,310000,450000],KD_SHOP_K={silah:1,zirh:.8,kask:.55,ayak:.55,kolye:.65,kalkan:.6,bilezik:.7},KD_HP_PRICE=40;
const KD_SHOP_KIND=()=>SHOPF==='w'?'w':SHOPF==='a'?'a':'';
function kdCatalog(kind=KD_SHOP_KIND(),raw=false){
 const gear=[],pot=[],scroll=[],wings=[],mounts=[],cls=KD_PLAYABLE_CLASSES.includes(P.cls)?P.cls:'war';
 if(kind)for(const type of kind==='w'?['silah']:SLOTS.filter(t=>!['silah','kanat','pelerin'].includes(t))){const T=TYPES[type];if(!T)continue;const own=['silah','zirh'].includes(type);
  for(const c of own?[cls,...KD_PLAYABLE_CLASSES.filter(c=>c!==cls)]:[null])for(const yay of (c==='nin'||c==='war'||c==='mag')&&type==='silah'?[0,1]:[0])for(let t=0;t<T.tiers.length;t++){const d=c?KD_GEAR_MODELS.find(d=>d.cls===c&&d.type===type&&d.tier===t&&!!d.yay===!!yay):null;if(own&&(!d||KD_TIER_LV[t]>KD_DUSME_LV))continue;
   gear.push({sku:'gear:'+type+':'+t+(c?':'+c:'')+(yay?':yay':''),name:d?.name||T.tiers[t],price:d?.price??Math.max(40,Math.round(KD_SHOP_PRICE[t]*(KD_SHOP_K[type]||.6)/10)*10),art:()=>kdItemIcon({type,tier:t,gearClass:c||undefined,yay}),type,t,yay,lvl:KD_TIER_LV[t],row:type+(c||'')+(yay?'yay':''),w:kdCellSpan({type}),gearClass:c||undefined})}}
 if(!kind){
  pot.push({sku:'pazar',st:'pazar',name:'Pazar Paketi',price:100,art:()=>kdMatIcon('pazar'),row:'tezgah'});
  pot.push({sku:'hp',st:'hp',name:kdHp.name,price:KD_HP_PRICE,art:()=>kdSprite(0),row:'pot'});
  for(const [k,p] of Object.entries(POT_DEF))(p.scroll?scroll:pot).push({sku:'pot:'+k,st:'pot_'+k,name:p.n,price:p.price,art:()=>kdMatIcon('pot_'+k),row:p.scroll?'scroll':'pot'});
  if(typeof MOUNTS!=='undefined'&&typeof kdMountOwn==='function')for(const [id,m] of Object.entries(MOUNTS))mounts.push({sku:'mnt:'+id,name:'Binek Mührü: '+m.n,price:m.price,art:()=>kdMatIcon('mnt_'+id),mount:id,lvl:m.lvl,row:'mount'});
  KD_WING_TYPES.forEach((w,t)=>wings.push({sku:'wing:'+t,name:w.name,price:100,art:()=>kdItemIcon({type:'kanat',tier:t}),type:'kanat',t,row:'wing'}))}
 const groups={gear,pot,scroll,mounts,wings};
 if(!raw&&typeof CFG!=='undefined'&&CFG.shop234)for(const k of Object.keys(groups)){
  groups[k]=groups[k].filter(r=>{
   const rule=CFG.shop234[r.sku];
   if(!r.mount&&Number.isSafeInteger(rule?.price)&&rule.price>=1&&rule.price<=1e9)r.price=rule.price;
   return !rule?.hidden
  })
 }
 return groups;
}
function kdVendorNear(){const id=NPC_OPEN_ID()||(SHOPF==='w'?'silahci':SHOPF==='a'?'zirhci':'tuccar');if(typeof NPCS!=='undefined'){const n=NPCS.find(n=>n.id===id);return !!(n&&['tuccar','silahci','zirhci'].includes(id)&&Math.hypot(P.x-n.x,P.z-n.z)<7)}return nearNpc(id)}
const kdShopRows=()=>Object.values(kdCatalog()).flat();
// Neden alınamadığı: boş yazı, alınabilir demektir.
function kdShopWhy(r,q=1){if(r.mount&&kdMountOwn(r.mount))return 'Bu binek sende var.';if(r.mount&&P.lvl<r.lvl)return 'Bu bineğe Sv. '+r.lvl+' olunca binebilirsin.';if(P.gold<r.price*q)return 'Yeterli akçen yok: '+fmt(r.price*q)+' akçe gerekli.';if(r.type&&invFree()<1)return 'Çantanda boş yer yok.';return ''}
let kdShopAsk=null,kdShelf='all';
function kdSell(i){if(sysKind!=='shop'||$('#wSys').hidden||dead||!kdVendorNear()||!Number.isInteger(i)||!P.inv[i])return false;const it=P.inv[i],price=sellPrice(it);if(!Number.isFinite(price)||price<0)return false;P.inv.splice(i,1);P.gold+=price;kdShopAsk=null;if(typeof sel!=='undefined')sel=null;log(esc(itemName(it))+' satıldı: '+fmt(price)+' akçe','#f3d36a');save();refreshWins();return true}
// Geliştirilmiş ya da nadir eşya tek tıkla satılmaz, önce sorulur.
function kdSellClick(i){const it=P.inv[i];if(!it)return;if((it.plus>=3||it.r>=2||it.s?.some?.(Boolean))&&kdShopAsk!==it){kdShopAsk=it;kdRenderShop();return}kdSell(i)}
function kdShopNote(){
 if(kdShopTab==='sat'){const i=kdShopAsk?P.inv.indexOf(kdShopAsk):-1;return i>=0?'<b>'+esc(itemName(kdShopAsk))+'</b> değerli bir eşya. '+fmt(sellPrice(kdShopAsk))+' akçeye satılsın mı? <button class="k-btn" data-kd-sell="'+i+'">Evet, sat</button> <button class="k-btn" data-kd-sellno>Vazgeç</button>':'Satmak istediğin eşyaya tıkla.'}
 return 'Almak için tıkla.'+(KD_SHOP_KIND()?' Ctrl + tık ile silah veya zırhı dene.':' Shift + sağ tık ile 50 iksir seç.')}
function kdRenderShop(){
 if(!['al','sat'].includes(kdShopTab))kdShopTab='al';const kind=KD_SHOP_KIND(),sat=kdShopTab==='sat',B=$('#sysBd'),old=B.querySelector?.('.kd-dk')?.scrollTop||0,C=10;
 $('#sysT').textContent=kind==='w'?'Silahçı Kerem · Dükkân':kind==='a'?'Zırhçı Melike · Dükkân':'Tüccar Ayaz · Dükkân';
 const rows=sat?[]:kdShopRows(),groups=[...new Set(rows.map(r=>r.row))];
 if(!sat&&!groups.includes(kdShelf))kdShelf='all';
 const tabs=sat?'':'<select aria-label="Ürün grubu" id="kdShelf"><option value="all">Tüm ürünler</option>'+groups.map(k=>{
  const r=rows.find(v=>v.row===k),cls={war:'Savaşçı',nin:'Ninja',mag:'Kara Büyücü',spi:'Ay Işığı'}[r.gearClass];
  const name=({tezgah:'Pazar Paketi',pot:'İksirler',scroll:'Parşömenler',wing:'Kanatlar',mount:'Binekler'})[k]||(cls?cls+' · ':'')+(r.yay?(r.gearClass==='war'?'Çift el':r.gearClass==='mag'?'Kılıç':'Yay'):r.gearClass==='nin'&&r.type==='silah'?'Hançer':TYPES[r.type]?.n||r.type||k);
  return '<option value="'+k+'"'+(k===kdShelf?' selected':'')+'>'+esc(name)+'</option>'
 }).join('')+'</select>';
 let h='',y=1;
 if(sat){
  const cells=kdPackCells(P.inv.map((it,i)=>({it,i})),C,100);
  cells.forEach((e,k)=>{if(e===true)return;const {it,i,span}=e;
   h+='<button type="button" style="grid-area:'+(1+Math.floor(k/C))+'/'+(k%C+1)+'/span '+span+'/span 1" class="kd-dk-es '+it.type+(it.rod||it.gearClass==='spi'?' can':'')+(kdShopAsk===it?' on':'')+'" data-kd-sellask="'+i+'" data-tipinv="'+i+'" aria-label="'+esc(itemName(it))+'">'+kdItemIcon(it)+(it.type==='kanat'?'':'<u>+'+(it.plus||0)+'</u>')+'</button>'});
  y=Math.ceil(cells.length/C)+1}
 else{let row=null,x=0,hh=1;for(const r of rows){if(kdShelf!=='all'&&r.row!==kdShelf)continue;if(r.row!==row||x>=C){if(row!==null)y+=hh;row=r.row;x=0;hh=r.w||1}const why=kdShopWhy(r),dis=r.gearClass&&r.gearClass!==P.cls;
   h+='<button type="button" class="kd-dk-es'+(r.w>1?' '+r.type+(r.type==='silah'&&r.gearClass==='spi'?' can':''):'')+(dis?' dis':'')+(r.lvl>P.lvl?' sv':'')+(P.gold<r.price?' pr':'')+(why&&r.mount&&kdMountOwn(r.mount)?' var':'')+'" style="grid-area:'+y+'/'+(x+1)+'/span '+hh+'/span 1" data-kd-buy="'+r.sku+'" data-tipshop="'+r.sku+'" aria-label="'+esc(r.name)+' · '+fmt(r.price)+' akçe">'+r.art()+(r.type&&r.type!=='kanat'?'<u>+0</u>':'')+'</button>';x++}
  y=Math.max(kind==='a'?0:kind?10:6,y+hh)}
 B.innerHTML=tabs+'<div class="kd-dk" style="--r:'+Math.max(10,y-1)+'">'+h+'</div><p class="kd-dk-not">'+kdShopNote()+'</p>'+(!sat&&!kind?'<div class="kd-dk-adet"><span>İksir adedi</span>'+[1,10,50].map(n=>'<button type="button" class="k-btn'+(kdShopQty===n?' on':'')+'" data-kd-qty="'+n+'" aria-pressed="'+(kdShopQty===n)+'">'+n+'</button>').join('')+'</div>':'')+
 '<div class="kd-dk-alt"><button type="button" class="k-btn'+(sat?'':' on')+'" data-kd-shop="al" aria-pressed="'+!sat+'">Satın Al</button><button type="button" class="k-btn'+(sat?' on':'')+'" data-kd-shop="sat" aria-pressed="'+sat+'">Sat</button><span><b>'+fmt(P.gold)+'</b> akçe<small>Çanta '+P.inv.length+'/'+INV_N+'</small></span></div>';
 const grid=B.querySelector?.('.kd-dk');if(grid)grid.scrollTop=old;B.scrollTop=0;
}
{
 const prev=renderSysBody;renderSysBody=function(){if(sysKind!=='shop')return prev();if(!$('#wSys').hidden)kdRenderShop()};
 const open=openSys;openSys=function(k){if(k==='shop'){kdShopTab='al';kdShopQty=1;kdShopAsk=null;kdShelf='all'}open(k);if(k==='shop'&&innerWidth>=800){$('#wInv').hidden=false;renderInv()}};
}
function kdBuy(sku){if(sysKind!=='shop'||$('#wSys').hidden||dead)return;if(!kdVendorNear()){log('Alışveriş için ilgili tüccarın yanına git.','#ff8a70');return}if(kdShopTab!=='al')return;const row=kdShopRows().find(r=>r.sku===sku);if(!row)return;
 const q=row.st&&sku!=='pazar'?kdShopQty:1,total=row.price*q;if(![1,10,50].includes(q)||!Number.isFinite(total)||total<0)return;const why=kdShopWhy(row,q);if(why){log(why,'#ff8a70');return}
 if(row.mount){kdMountBuy(row.mount);return}
 if(row.type){const it=makeItem(row.type,KD_TIER_LV[row.t],0,0);it.tier=row.t;if(row.gearClass)it.gearClass=row.gearClass;delete it.yay;if(row.yay)it.yay=1;P.inv.push(it)}else if(sku==='hp')P.pot+=q;else P.mats[row.st]=(P.mats[row.st]||0)+q;
 P.gold-=total;log('Satın alındı: '+row.name+(q>1?' ×'+q:''),'#f3d36a');tone(990,.06,'sine',.03);refreshWins();save();
}
document.addEventListener('contextmenu',e=>{const el=e.target.closest?.('.kd-dk [data-kd-buy],.kd-dk [data-kd-sellask]');if(!el)return;e.preventDefault();if(el.dataset.kdBuy)kdCounterAsk(el.dataset.kdBuy,e);else kdCounterSell(+el.dataset.kdSellask)});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-kd-page],[data-kd-stack],[data-kd-hp-use],[data-kd-shop],[data-kd-qty],[data-kd-buy],[data-kd-sell],[data-kd-sellask],[data-kd-sellno]');if(!el)return;const d=el.dataset;
 if(d.kdPage!==undefined){
  kdBagPage=Math.max(0,Math.min(KD_BAG_PAGES-1,Number(d.kdPage)|0));
  kdSelected=null;if(typeof sel!=='undefined')sel=null;
  $('#grid').scrollTop=0;renderInv()
 }
 if(d.kdStack){kdSelected=d.kdStack;if(typeof sel!=='undefined')sel=null;kdSelectVisual()}
 if(d.kdHpUse!==undefined)potion()
 if(d.kdShop&&['al','sat'].includes(d.kdShop)){kdShopTab=d.kdShop;const sc=$('#sysBd .kd-dk');if(sc)sc.scrollTop=0;kdShopAsk=null;kdRenderShop();$('#sysBd').scrollTop=0}
 if(d.kdSellask!==undefined)kdCounterSell(+d.kdSellask);if(d.kdSellno!==undefined){kdShopAsk=null;kdRenderShop()}
 if(d.kdQty&&[1,10,50].includes(+d.kdQty)){kdShopQty=+d.kdQty;kdRenderShop()}
 if(d.kdBuy)kdCounterAsk(d.kdBuy,e);if(d.kdSell!==undefined)kdSell(+d.kdSell);
});
/* Storage v2: existing equipment stays in P.depot; stacks have separate slots. */
const KD_DEPOT_CAP=80;
let kdDepotTab='gear',kdDepotPick=null,kdDepotQty='all';
function kdDepotState(){if(!Array.isArray(P.depot))P.depot=[];if(!P.depotStacks||typeof P.depotStacks!=='object')P.depotStacks={pot:0,mats:{},cry:{}};P.depotStacks.mats??={};P.depotStacks.cry??={};P.depotStacks.pot??=0;return P.depotStacks}
function kdDepotStackRef(obj,id){if(id==='hp')return [obj,'pot'];if(id.startsWith('cry:')&&CRY[id.slice(4).split('_')[0]])return [obj.cry,id.slice(4)];if(MATDEF[id])return [obj.mats,id];return null}
function kdDepotTransfer(side,id,kind,amount){
 if(!['bag','depot'].includes(side)||sysKind!=='depot'||$('#wSys').hidden||dead||!nearNpc('depocu'))return false;
 const store=kdDepotState(),into=side==='bag';
 if(kind==='gear'){
  const from=into?P.inv:P.depot,to=into?P.depot:P.inv,i=Number(id);
  if(!Number.isInteger(i)||i<0||i>=from.length||!from[i]||to.length>=(into?KD_DEPOT_CAP:INV_N))return false;
  to.push(from.splice(i,1)[0]);if(typeof sel!=='undefined')sel=null;
 }else if(kind==='stack'){
  const from=kdDepotStackRef(into?P:store,id),to=kdDepotStackRef(into?store:P,id);if(!from||!to||!from[0]||!to[0])return false;
  const available=from[0][from[1]]||0,have=to[0][to[1]]||0,q=amount==='all'?available:Math.min(available,Number(amount));
  if(!Number.isSafeInteger(q)||q<=0||!Number.isSafeInteger(have+q)||into&&have===0&&kdStacks(store).length>=KD_DEPOT_CAP)return false;
  from[0][from[1]]=available-q;to[0][to[1]]=have+q;
 }else return false;
 kdDepotPick=null;save();refreshWins();return true;
}
function kdDepotRows(side,items,cap,kind){
 const select=kdDepotPick,html=items.map((it,i)=>{const gear=kind==='gear',id=gear?i:it.id,name=gear?itemName(it):it.name;
  return '<button class="kd-tile '+(select&&select.side===side&&select.id===String(id)?'on':'')+'" data-kd-storage-pick="'+side+':'+esc(String(id))+'" aria-label="'+esc(name)+'">'+(gear?kdItemIcon(it)+(it.type==='kanat'?'':'<span class="kd-count">+'+(it.plus||0)+'</span>'):it.art()+'<span class="kd-count">'+fmt(it.count)+'</span>')+'</button>'}).join('');
 return '<div class="kd-depot-grid">'+html+Array.from({length:Math.max(0,cap-items.length)},()=>'<div class="kd-tile kd-blank"></div>').join('')+'</div>';
}
function kdRenderDepot(){
 const store=kdDepotState(),gear=kdDepotTab==='gear',bag=gear?P.inv:kdStacks(),depot=gear?P.depot:kdStacks(store);
 const picked=kdDepotPick,selected=picked?(picked.side==='bag'?bag:depot)[gear?Number(picked.id):(picked.side==='bag'?bag:depot).findIndex(st=>st.id===picked.id)]:null;
 const name=selected?(gear?itemName(selected):selected.name):'Bir eşya seç';
 $('#sysT').textContent='Depocu Hasan · Kişisel depo';
 $('#sysBd').innerHTML=kdTabs([['gear','Ekipman'],['stack','İksir ve malzeme']],kdDepotTab,'depot-tab')+
 '<div class="kd-depot-layout"><section><header><b>Depo</b><span>'+depot.length+'/'+KD_DEPOT_CAP+'</span></header>'+kdDepotRows('depot',depot,KD_DEPOT_CAP,kdDepotTab)+'</section><section><header><b>Çanta</b><span>'+bag.length+(gear?'/'+INV_N:' çeşit')+'</span></header>'+kdDepotRows('bag',bag,gear?INV_N:Math.max(16,bag.length),kdDepotTab)+'</section></div>'+
 '<div class="kd-depot-action"><div><b>'+esc(name)+'</b>'+(selected?'<small>'+(gear?'Ekipman':fmt(selected.count)+' adet')+'</small>':'')+'</div>'+
 (!gear?'<div class="kd-qty">'+[1,10,'all'].map(q=>'<button class="kd-tab '+(String(q)===kdDepotQty?'on':'')+'" data-kd-depot-qty="'+q+'">'+(q==='all'?'Tümü':q)+'</button>').join('')+'</div>':'')+
 '<button class="mb" data-kd-storage-move '+(selected?'':'disabled')+'>'+(picked?.side==='depot'?'Çantaya al':'Depoya koy')+'</button></div>';
}
{const before=renderSysBody;renderSysBody=function(){if(sysKind==='depot'&&!$('#wSys').hidden){kdRenderDepot();return}before()};const open=openSys;openSys=function(k){if(k==='depot'){kdDepotTab='gear';kdDepotPick=null;kdDepotQty='all'}open(k)}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-kd-depot-tab],[data-kd-storage-pick],[data-kd-depot-qty],[data-kd-storage-move]');if(!b||sysKind!=='depot'||$('#wSys').hidden)return;
 const d=b.dataset;if(d.kdDepotTab&&['gear','stack'].includes(d.kdDepotTab)){kdDepotTab=d.kdDepotTab;kdDepotPick=null;kdRenderDepot()}
 else if(d.kdStoragePick){const [side,...id]=d.kdStoragePick.split(':');kdDepotPick={side,id:id.join(':')};kdRenderDepot()}
 else if(['1','10','all'].includes(d.kdDepotQty)){kdDepotQty=d.kdDepotQty;kdRenderDepot()}
 else if(d.kdStorageMove!==undefined&&kdDepotPick&&!kdDepotTransfer(kdDepotPick.side,kdDepotPick.id,kdDepotTab,kdDepotQty)){log('Aktarım yapılamadı. Kapasiteyi ve depocuya yakınlığını kontrol et.','#ff8a70')}
});
/* İlk 20 seviyenin görev zinciri; eski görev kimlikleri ve oyuncu kayıtları korunur. */
Object.assign(QUEST_DEF.find(q=>q.id==='q2'),{lvl:5});
Object.assign(QUEST_DEF.find(q=>q.id==='q4'),{lvl:10,name:'Beceriye İlk Adım',d:'Bir beceri parşömeni veya sınıfına ait beceri kitabı oku.'});
Object.assign(QUEST_DEF.find(q=>q.id==='q7'),{lvl:12});
Object.assign(QUEST_DEF.find(q=>q.id==='q8'),{lvl:16});
QUEST_DEF.push(
 {id:'q9',name:'Yağmacıların İzinde',d:'15 Ork Yağmacı yen.',ev:'kill',t:'domuz',n:15,lvl:10,rw:{gold:2800,exp:3000,mats:{pot_mp_s:8,book0:1}}},
 {id:'q10',name:'Kemik Sınırı',d:'12 Kemik Akıncı yen.',ev:'kill',t:'kemik',n:12,lvl:12,rw:{gold:4500,exp:4500,mats:{pot_hp_l:5,pot_mp_l:4}}},
 {id:'q11',name:'Gölge Avı',d:'10 Gölge İblis yen.',ev:'kill',t:'orumcek',n:10,lvl:18,rw:{gold:7000,exp:8500,mats:{upstone:4,pot_mp_l:5}}},
 {id:'q12',name:'Gölge Mührü',d:'Gölge Kuyusu Mührü’nü yok et.',ev:'seal',t:'s3',n:1,lvl:20,rw:{gold:11000,exp:13000,mats:{protect:2,pot_hp_l:10}}});
QUEST_DEF.sort((a,b)=>a.lvl-b.lvl);

document.addEventListener('change',e=>{
 if(e.target.id==='kdShelf'){kdShelf=e.target.value;kdRenderShop();const grid=$('#sysBd .kd-dk');if(grid)grid.scrollTop=0}
});
function kdCounterSell(i){
 const it=P.inv[i];if(!it||!kdVendorNear()||dead||sysKind!=='shop')return;
 const price=sellPrice(it);
 if(!Number.isSafeInteger(price)||price<0)return;
 kdSor({baslik:'Tüccara sat',evet:'Sat',hayir:'Vazgeç',sinif:'dar',html:
  '<div class="slot big">'+kdItemIcon(it)+'</div><p><b>'+esc(itemName(it))+'</b></p>'+
  '<p>Alacağın tutar <b>'+fmt(price)+' akçe</b></p>'+
  (it.plus>=3||it.r>=2||it.s?.some(Boolean)?'<p style="color:#ff977b">Değerli eşya · Bu satış geri alınamaz.</p>':''),
  ok:()=>{if(P.inv[i]===it&&sellPrice(it)===price&&!kdTrade)kdSell(i);else log('Çanta veya ticaret durumu değişti. Tekrar dene.')}})
}
function kdCounterAsk(sku,event){
 const r=kdShopRows().find(v=>v.sku===sku);
 if(!r||dead||sysKind!=='shop'||!kdVendorNear()||kdShopTab!=='al')return;
 if(event.ctrlKey&&['silah','zirh'].includes(r.type))return kdFitting(r);
 const q=r.st&&sku!=='pazar'?(event.shiftKey?50:kdShopQty):1,why=kdShopWhy(r,q),total=q*r.price;
 if(why)return log(why,'#ff9876');
 const vendor=NPC_OPEN_ID();
 kdSor({baslik:'Satın al',evet:'Satın al',hayir:'Vazgeç',sinif:'dar',html:
  '<div class="slot big">'+r.art()+'</div><p><b>'+esc(r.name)+(q>1?' × '+q:'')+'</b></p>'+
  (r.gearClass&&r.gearClass!==P.cls?'<p style="color:#ff9573">Başka sınıfa ait.</p>':'')+
  (r.lvl>P.lvl?'<p>Kuşanma seviyesi '+r.lvl+'</p>':'')+
  '<p>Toplam <b>'+fmt(total)+' akçe</b></p><p>Kalan bakiye '+fmt(P.gold-total)+' akçe</p>',ok:()=>{
   const live=kdShopRows().find(v=>v.sku===sku);
   if(!live||live.price!==r.price||NPC_OPEN_ID()!==vendor||kdTrade)return log('Ürün veya ticaret durumu değişti.');
   const old=kdShopQty;try{kdShopQty=q;kdBuy(sku)}finally{kdShopQty=old}
  }})
}
