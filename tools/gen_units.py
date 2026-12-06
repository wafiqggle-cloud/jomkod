"""Writes src/data5.js (EN) and src2/bm3.js (BM) for units 11-15, the syllabus topics the first ten units did not cover.
Each question: (q_en, opts_en, answer, why_en, q_bm, opts_bm or None (same as EN), why_bm, extra) — extra may hold qc / m."""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent

def Q(qe, oe, a, we, qb, ob, wb, **x):
    return (qe, oe, a, we, qb, ob, wb, x)

UNITS = [
 dict(id=11, en=("The Internet & multimedia", "How the Internet carries web pages, and how text, images, sound and video are stored."),
      bm=("Internet & multimedia", "Cara Internet membawa halaman web, dan cara teks, imej, bunyi dan video disimpan."),
      refs=["SC015 Internet technology", "SC015 Multimedia"],
      lessons=[
  (("The Internet and the web", "Internet dan web"), [
    Q("The World Wide Web is…", ["A service that runs on the Internet", "Another name for the Internet", "A type of network cable", "A web browser"], 0, "The Internet is the network; the web is one service on it, like email.",
      "World Wide Web ialah…", ["Satu perkhidmatan yang berjalan di Internet", "Nama lain bagi Internet", "Sejenis kabel rangkaian", "Pelayar web"], "Internet ialah rangkaian; web ialah satu perkhidmatan di atasnya, seperti e-mel."),
    Q("Which protocol does a browser use to fetch web pages?", ["HTTP / HTTPS", "FTP", "SMTP", "POP3"], 0, "SMTP sends email, POP3 receives it, FTP transfers files.",
      "Protokol manakah digunakan pelayar untuk mendapatkan halaman web?", None, "SMTP menghantar e-mel, POP3 menerimanya, FTP memindahkan fail.", m=1),
    Q("What does a DNS server do?", ["Turns domain names into IP addresses", "Stores web pages", "Blocks viruses", "Charges the battery"], 0, "moe.gov.my becomes an IP address the network can route to.",
      "Apakah fungsi pelayan DNS?", ["Menukar nama domain kepada alamat IP", "Menyimpan halaman web", "Menyekat virus", "Mengecas bateri"], "moe.gov.my ditukar kepada alamat IP yang boleh dihala oleh rangkaian."),
    Q("Which device joins a home network to the Internet and forwards packets?", ["Router", "Monitor", "Scanner", "Speaker"], 0, "A router directs packets between networks.",
      "Peranti manakah menyambungkan rangkaian rumah ke Internet dan menghantar paket?", ["Penghala (router)", "Monitor", "Pengimbas", "Pembesar suara"], "Penghala mengarahkan paket antara rangkaian."),
    Q("Which is a valid IPv4 address?", ["192.168.1.10", "256.1.1.1", "192.168.1", "10.0.0.0.1"], 0, "Four numbers, each 0 to 255.",
      "Antara berikut, yang manakah alamat IPv4 yang sah?", None, "Empat nombor, setiap satu 0 hingga 255.", m=1),
  ]),
  (("Multimedia", "Multimedia"), [
    Q("Multimedia combines…", ["Text, graphics, audio, video and animation", "Only text and numbers", "Only hardware", "Only sound"], 0, "Two or more media together, often interactive.",
      "Multimedia menggabungkan…", ["Teks, grafik, audio, video dan animasi", "Teks dan nombor sahaja", "Perkakasan sahaja", "Bunyi sahaja"], "Dua atau lebih media bersama, selalunya interaktif."),
    Q("An image made of a grid of pixels is a…", ["Bitmap (raster) image", "Vector image", "MIDI file", "Font"], 0, "Bitmaps lose quality when enlarged; vectors do not.",
      "Imej yang terdiri daripada grid piksel ialah…", ["Imej bitmap (raster)", "Imej vektor", "Fail MIDI", "Fon"], "Bitmap hilang kualiti apabila dibesarkan; vektor tidak."),
    Q("Which format compresses photos with some loss of quality?", ["JPEG", "PNG", "BMP", "TXT"], 0, "JPEG is lossy; PNG is lossless; BMP is usually uncompressed.",
      "Format manakah memampatkan foto dengan sedikit kehilangan kualiti?", None, "JPEG bersifat lossy; PNG lossless; BMP biasanya tidak dimampatkan.", m=1),
    Q("Which file is an audio format?", ["MP3", "GIF", "PNG", "HTML"], 0, "GIF and PNG are images; HTML is a web page.",
      "Fail manakah ialah format audio?", None, "GIF dan PNG ialah imej; HTML ialah halaman web.", m=1),
    Q("Interactive multimedia means the user can…", ["Control what is shown and when", "Only watch from start to end", "Only print it", "Only hear it"], 0, "For example, clicking through a learning app.",
      "Multimedia interaktif bermaksud pengguna boleh…", ["Mengawal apa yang dipaparkan dan bila", "Hanya menonton dari awal hingga akhir", "Hanya mencetaknya", "Hanya mendengarnya"], "Contohnya, mengklik dalam aplikasi pembelajaran."),
  ]),
 ], quiz=[
    Q("HTTPS differs from HTTP because it…", ["Encrypts the data sent", "Is faster on every network", "Needs no server", "Only works offline"], 0, "The S stands for secure: the connection is encrypted.",
      "HTTPS berbeza daripada HTTP kerana ia…", ["Menyulitkan data yang dihantar", "Lebih laju pada setiap rangkaian", "Tidak perlukan pelayan", "Hanya berfungsi luar talian"], "S bermaksud secure: sambungan disulitkan."),
    Q("In https://www.moe.gov.my/about, which part is the domain name?", ["www.moe.gov.my", "https", "/about", "about.my"], 0, "https is the protocol and /about is the path.",
      "Dalam https://www.moe.gov.my/about, bahagian manakah nama domain?", None, "https ialah protokol dan /about ialah laluan.", m=1),
    Q("Bandwidth is…", ["How much data can be sent per second", "The size of a monitor", "The number of web pages", "The length of a cable"], 0, "Measured in bits per second, such as 100 Mbps.",
      "Lebar jalur (bandwidth) ialah…", ["Jumlah data yang boleh dihantar sesaat", "Saiz monitor", "Bilangan halaman web", "Panjang kabel"], "Diukur dalam bit sesaat, seperti 100 Mbps."),
    Q("Vector graphics stay sharp when…", ["They are enlarged", "They are printed in black", "They are compressed as JPEG", "They are made of pixels"], 0, "They are stored as shapes and maths, not pixels.",
      "Grafik vektor kekal tajam apabila…", ["Ia dibesarkan", "Ia dicetak hitam", "Ia dimampatkan sebagai JPEG", "Ia diperbuat daripada piksel"], "Ia disimpan sebagai bentuk dan matematik, bukan piksel."),
    Q("Which format uses lossless compression?", ["PNG", "JPEG", "MP3", "MP4"], 0, "PNG keeps every pixel exactly.",
      "Format manakah menggunakan pemampatan lossless?", None, "PNG mengekalkan setiap piksel dengan tepat.", m=1),
 ]),
 dict(id=12, en=("Computer ethics & security", "Use computers responsibly, know the law, and protect data from common threats."),
      bm=("Etika & keselamatan komputer", "Guna komputer secara bertanggungjawab, kenali undang-undang, dan lindungi data daripada ancaman biasa."),
      refs=["SC015 Computer ethics and security"],
      lessons=[
  (("Ethics and the law", "Etika dan undang-undang"), [
    Q("Copying and sharing paid software without a licence is…", ["Software piracy", "Phishing", "Spam", "Encryption"], 0, "It breaks copyright law.",
      "Menyalin dan berkongsi perisian berbayar tanpa lesen ialah…", ["Cetak rompak perisian", "Pancingan data (phishing)", "Spam", "Penyulitan"], "Ia melanggar undang-undang hak cipta."),
    Q("Which Malaysian law makes unauthorised access to a computer an offence?", ["Computer Crimes Act 1997", "Digital Signature Act 1997", "Copyright Act 1987", "Personal Data Protection Act 2010"], 0, "Hacking into a system without permission falls under the Computer Crimes Act.",
      "Undang-undang Malaysia manakah menjadikan capaian tanpa kebenaran ke komputer suatu kesalahan?", ["Akta Jenayah Komputer 1997", "Akta Tandatangan Digital 1997", "Akta Hak Cipta 1987", "Akta Perlindungan Data Peribadi 2010"], "Menceroboh sistem tanpa kebenaran termasuk di bawah Akta Jenayah Komputer."),
    Q("Copying someone's work into your assignment without credit is…", ["Plagiarism", "Netiquette", "Backup", "Citation"], 0, "Always cite your sources.",
      "Menyalin kerja orang lain ke dalam tugasan anda tanpa penghargaan ialah…", ["Plagiarisme", "Netiket", "Sandaran", "Petikan"], "Sentiasa nyatakan sumber anda."),
    Q("Intellectual property includes…", ["Copyrights, patents and trademarks", "Computers and printers", "Passwords only", "Electricity bills"], 0, "Creations of the mind that the law protects.",
      "Harta intelek termasuk…", ["Hak cipta, paten dan cap dagangan", "Komputer dan pencetak", "Kata laluan sahaja", "Bil elektrik"], "Hasil ciptaan minda yang dilindungi undang-undang."),
    Q("Which is good netiquette?", ["Be polite and avoid typing in ALL CAPITALS", "Share your friend's photo without asking", "Post rumours to get likes", "Reply to spam"], 0, "All capitals reads as shouting online.",
      "Antara berikut, yang manakah netiket yang baik?", ["Bersopan dan elakkan menaip dalam HURUF BESAR SEMUA", "Kongsi foto kawan tanpa bertanya", "Siar khabar angin untuk dapat suka", "Balas e-mel spam"], "Huruf besar semua dibaca sebagai menjerit dalam talian."),
  ]),
  (("Security threats and protection", "Ancaman dan perlindungan keselamatan"), [
    Q("A fake email that asks for your bank password is…", ["Phishing", "A firewall", "A backup", "A patch"], 0, "Banks never ask for your password by email.",
      "E-mel palsu yang meminta kata laluan bank anda ialah…", ["Pancingan data (phishing)", "Tembok api", "Sandaran", "Tampalan"], "Bank tidak pernah meminta kata laluan melalui e-mel."),
    Q("Malware that locks your files and demands payment is…", ["Ransomware", "Adware", "Spyware", "A cookie"], 0, "Ransomware encrypts files and asks for a ransom.",
      "Perisian hasad yang mengunci fail anda dan meminta bayaran ialah…", ["Ransomware", "Adware", "Spyware", "Kuki"], "Ransomware menyulitkan fail dan meminta wang tebusan."),
    Q("A worm differs from a virus because a worm…", ["Spreads by itself without attaching to a file", "Is always harmless", "Only affects printers", "Needs a USB drive to exist"], 0, "A virus needs a host file; a worm copies itself across networks.",
      "Cecacing (worm) berbeza daripada virus kerana cecacing…", ["Merebak sendiri tanpa melekat pada fail", "Sentiasa tidak berbahaya", "Hanya menjejaskan pencetak", "Perlukan pemacu USB untuk wujud"], "Virus perlukan fail perumah; cecacing menyalin dirinya merentas rangkaian."),
    Q("What protects a network by filtering the traffic that comes in and goes out?", ["A firewall", "A scanner", "A modem cable", "A screensaver"], 0, "Firewalls allow or block traffic by rules.",
      "Apakah yang melindungi rangkaian dengan menapis trafik masuk dan keluar?", ["Tembok api (firewall)", "Pengimbas", "Kabel modem", "Penyelamat skrin"], "Tembok api membenarkan atau menyekat trafik mengikut peraturan."),
    Q("Which is the strongest password?", ["Kel@ntan#2026!", "password123", "12345678", "ali2008"], 0, "Long, mixed letters, numbers and symbols, not a common word.",
      "Kata laluan manakah paling kuat?", None, "Panjang, campuran huruf, nombor dan simbol, bukan perkataan biasa.", m=1),
  ]),
 ], quiz=[
    Q("Encryption turns readable data into…", ["Ciphertext", "Plaintext", "A virus", "A backup"], 0, "Only someone with the key can turn it back.",
      "Penyulitan menukar data yang boleh dibaca kepada…", ["Teks sifer", "Teks biasa", "Virus", "Sandaran"], "Hanya orang yang ada kunci boleh menukarnya semula."),
    Q("Two-factor authentication asks for…", ["Two kinds of proof, such as a password and a code", "Two passwords typed twice", "Two usernames", "Two computers"], 0, "Something you know plus something you have.",
      "Pengesahan dua faktor meminta…", ["Dua jenis bukti, seperti kata laluan dan kod", "Dua kata laluan ditaip dua kali", "Dua nama pengguna", "Dua komputer"], "Sesuatu yang anda tahu ditambah sesuatu yang anda ada."),
    Q("Spyware…", ["Secretly collects information about the user", "Speeds up the computer", "Protects passwords", "Removes viruses"], 0, "It records activity without permission.",
      "Spyware…", ["Mengumpul maklumat pengguna secara rahsia", "Melajukan komputer", "Melindungi kata laluan", "Membuang virus"], "Ia merekod aktiviti tanpa kebenaran."),
    Q("Regular backups protect you most against…", ["Losing your data", "Slow typing", "Phishing emails arriving", "Spam calls"], 0, "If a disk fails or ransomware strikes, you can restore the files.",
      "Sandaran berkala paling melindungi anda daripada…", ["Kehilangan data", "Menaip perlahan", "E-mel phishing tiba", "Panggilan spam"], "Jika cakera rosak atau ransomware menyerang, fail boleh dipulihkan."),
    Q("Entering a computer system without permission is…", ["Hacking (unauthorised access)", "Netiquette", "Encryption", "Compression"], 0, "It is an offence under the Computer Crimes Act 1997.",
      "Memasuki sistem komputer tanpa kebenaran ialah…", ["Penggodaman (capaian tanpa kebenaran)", "Netiket", "Penyulitan", "Pemampatan"], "Ia satu kesalahan di bawah Akta Jenayah Komputer 1997."),
 ]),
 dict(id=13, en=("Databases", "Store data in tables, link them with keys, and ask questions with SQL."),
      bm=("Pangkalan data", "Simpan data dalam jadual, hubungkan dengan kunci, dan tanya soalan dengan SQL."),
      refs=["SC015 Database", "UniKL DIT Database Systems"],
      lessons=[
  (("Database concepts", "Konsep pangkalan data"), [
    Q("In a database table, one row is a…", ["Record", "Field", "Key", "Query"], 0, "A record holds everything about one item, such as one student.",
      "Dalam jadual pangkalan data, satu baris ialah…", ["Rekod", "Medan", "Kunci", "Pertanyaan"], "Rekod menyimpan semua tentang satu item, seperti seorang pelajar."),
    Q("One column in a table is a…", ["Field (attribute)", "Record", "Table", "Database"], 0, "For example, the name column.",
      "Satu lajur dalam jadual ialah…", ["Medan (atribut)", "Rekod", "Jadual", "Pangkalan data"], "Contohnya, lajur nama."),
    Q("Software used to create and manage databases is a…", ["DBMS", "Compiler", "Web browser", "Operating system"], 0, "Database Management System, such as MySQL.",
      "Perisian yang digunakan untuk mencipta dan mengurus pangkalan data ialah…", ["DBMS", "Pengkompil", "Pelayar web", "Sistem pengendalian"], "Sistem Pengurusan Pangkalan Data, seperti MySQL.", m=1),
    Q("Data redundancy means…", ["The same data is stored in several places", "Data is encrypted", "Data is deleted", "Data is sorted"], 0, "A database reduces redundancy, which saves space and avoids mismatches.",
      "Kelewahan data bermaksud…", ["Data yang sama disimpan di beberapa tempat", "Data disulitkan", "Data dipadam", "Data diisih"], "Pangkalan data mengurangkan kelewahan, menjimatkan ruang dan mengelakkan percanggahan."),
    Q("Which of these is a DBMS?", ["MySQL", "Photoshop", "Windows", "Chrome"], 0, "Others: Microsoft Access, PostgreSQL, Oracle.",
      "Antara berikut, yang manakah DBMS?", None, "Lain-lain: Microsoft Access, PostgreSQL, Oracle.", m=1),
  ]),
  (("Keys and SQL", "Kunci dan SQL"), [
    Q("A primary key must be…", ["Unique for every record", "The same for every record", "Always a name", "Left empty"], 0, "It identifies exactly one record.",
      "Kunci primer mesti…", ["Unik untuk setiap rekod", "Sama untuk setiap rekod", "Sentiasa nama", "Dibiarkan kosong"], "Ia mengenal pasti tepat satu rekod."),
    Q("A field that refers to the primary key of another table is a…", ["Foreign key", "Primary key", "Index card", "Password"], 0, "It links the two tables.",
      "Medan yang merujuk kunci primer jadual lain ialah…", ["Kunci asing", "Kunci primer", "Kad indeks", "Kata laluan"], "Ia menghubungkan dua jadual."),
    Q("Which SQL command reads data from a table?", ["SELECT", "INSERT", "UPDATE", "DELETE"], 0, "SELECT … FROM … returns rows.",
      "Arahan SQL manakah membaca data daripada jadual?", None, "SELECT … FROM … memulangkan baris.", m=1),
    Q("What does this query return?", ["Names of students older than 18", "All students", "Ages of every student", "Nothing, it is an error"], 0, "WHERE keeps only rows where age > 18; only the name column is shown.",
      "Apakah yang dipulangkan oleh pertanyaan ini?", ["Nama pelajar yang berumur lebih 18", "Semua pelajar", "Umur setiap pelajar", "Tiada, ia ralat"], "WHERE mengekalkan baris dengan age > 18; hanya lajur name dipaparkan.", qc="SELECT name FROM student WHERE age > 18;", m=1),
    Q("Which SQL command adds a new record?", ["INSERT", "SELECT", "ALTER", "DROP"], 0, "INSERT INTO student VALUES (…);",
      "Arahan SQL manakah menambah rekod baru?", None, "INSERT INTO student VALUES (…);", m=1),
  ]),
 ], quiz=[
    Q("One class has many students. In an ERD this relationship is…", ["One-to-many", "One-to-one", "Many-to-many", "None"], 0, "One class row links to many student rows.",
      "Satu kelas ada ramai pelajar. Dalam ERD hubungan ini ialah…", ["Satu-ke-banyak", "Satu-ke-satu", "Banyak-ke-banyak", "Tiada"], "Satu baris kelas dihubungkan kepada banyak baris pelajar."),
    Q("Which SQL keyword sorts the results?", ["ORDER BY", "GROUP", "SORT", "WHERE"], 0, "SELECT * FROM student ORDER BY name;",
      "Kata kunci SQL manakah mengisih hasil?", None, "SELECT * FROM student ORDER BY name;", m=1),
    Q("Which field is best as the primary key of a student table?", ["Matric number", "Name", "Age", "Hometown"], 0, "Names and ages repeat; a matric number does not.",
      "Medan manakah paling sesuai sebagai kunci primer jadual pelajar?", ["Nombor matrik", "Nama", "Umur", "Kampung halaman"], "Nama dan umur boleh berulang; nombor matrik tidak."),
    Q("Data integrity means the data is…", ["Accurate and consistent", "Very large", "Encrypted", "Old"], 0, "Keys and validation rules help keep integrity.",
      "Integriti data bermaksud data itu…", ["Tepat dan konsisten", "Sangat besar", "Disulitkan", "Lama"], "Kunci dan peraturan pengesahan membantu mengekalkan integriti."),
    Q("Which SQL command removes records?", ["DELETE", "REMOVE", "ERASE", "CUT"], 0, "DELETE FROM student WHERE id = 7;",
      "Arahan SQL manakah membuang rekod?", None, "DELETE FROM student WHERE id = 7;", m=1),
 ]),
 dict(id=14, en=("System development (SDLC)", "The phases of building an information system, from planning to maintenance."),
      bm=("Pembangunan sistem (SDLC)", "Fasa membina sistem maklumat, daripada perancangan hingga penyelenggaraan."),
      refs=["SC015 System development life cycle"],
      lessons=[
  (("The SDLC phases", "Fasa SDLC"), [
    Q("Which SDLC phase usually comes first?", ["Planning (preliminary investigation)", "Design", "Testing", "Maintenance"], 0, "First decide whether the project is needed and possible.",
      "Fasa SDLC manakah biasanya datang dahulu?", ["Perancangan (penyiasatan awal)", "Reka bentuk", "Pengujian", "Penyelenggaraan"], "Mula-mula tentukan sama ada projek diperlukan dan boleh dilaksanakan."),
    Q("Interviewing users to find out what the system must do happens in…", ["Analysis", "Design", "Implementation", "Maintenance"], 0, "Analysis gathers and studies the requirements.",
      "Menemu bual pengguna untuk mengetahui apa yang sistem mesti buat berlaku dalam fasa…", ["Analisis", "Reka bentuk", "Pelaksanaan", "Penyelenggaraan"], "Analisis mengumpul dan mengkaji keperluan."),
    Q("Drawing screen layouts and the database structure happens in…", ["Design", "Planning", "Analysis", "Maintenance"], 0, "Design turns requirements into a plan for building.",
      "Melukis susun atur skrin dan struktur pangkalan data berlaku dalam fasa…", ["Reka bentuk", "Perancangan", "Analisis", "Penyelenggaraan"], "Reka bentuk menukar keperluan kepada pelan pembinaan."),
    Q("Writing and testing the programs happens in…", ["Development", "Planning", "Analysis", "Maintenance"], 0, "Programmers code and test against the design.",
      "Menulis dan menguji atur cara berlaku dalam fasa…", ["Pembangunan", "Perancangan", "Analisis", "Penyelenggaraan"], "Pengaturcara menulis kod dan menguji berdasarkan reka bentuk."),
    Q("Fixing bugs and adding features after the system is in use is…", ["Maintenance", "Design", "Analysis", "Planning"], 0, "Maintenance is the longest phase of a system's life.",
      "Membaiki pepijat dan menambah ciri selepas sistem digunakan ialah…", ["Penyelenggaraan", "Reka bentuk", "Analisis", "Perancangan"], "Penyelenggaraan ialah fasa paling panjang dalam hayat sistem."),
  ]),
  (("Conversion and models", "Penukaran dan model"), [
    Q("Running the old and new systems side by side for a while is…", ["Parallel conversion", "Direct conversion", "Phased conversion", "Pilot conversion"], 0, "Safest, but costs the most effort.",
      "Menjalankan sistem lama dan baru serentak untuk satu tempoh ialah…", ["Penukaran selari", "Penukaran langsung", "Penukaran berperingkat", "Penukaran perintis"], "Paling selamat, tetapi paling banyak usaha."),
    Q("Switching everyone to the new system on one day is…", ["Direct conversion", "Parallel conversion", "Pilot conversion", "Phased conversion"], 0, "Fast, but risky if the new system fails.",
      "Menukar semua orang kepada sistem baru pada satu hari ialah…", ["Penukaran langsung", "Penukaran selari", "Penukaran perintis", "Penukaran berperingkat"], "Cepat, tetapi berisiko jika sistem baru gagal."),
    Q("Trying the new system in one branch before the rest is…", ["Pilot conversion", "Direct conversion", "Parallel conversion", "No conversion"], 0, "Problems show up in a small place first.",
      "Mencuba sistem baru di satu cawangan sebelum yang lain ialah…", ["Penukaran perintis", "Penukaran langsung", "Penukaran selari", "Tiada penukaran"], "Masalah muncul di tempat kecil dahulu."),
    Q("In the waterfall model…", ["Each phase finishes before the next starts", "All phases happen at once", "There is no testing", "Users write the code"], 0, "Phases flow down in order, like a waterfall.",
      "Dalam model air terjun (waterfall)…", ["Setiap fasa selesai sebelum fasa seterusnya bermula", "Semua fasa berlaku serentak", "Tiada pengujian", "Pengguna menulis kod"], "Fasa mengalir ke bawah mengikut urutan, seperti air terjun."),
    Q("Building a quick working model to get user feedback early is…", ["Prototyping", "Debugging", "Encryption", "Archiving"], 0, "Users try the prototype and say what to change.",
      "Membina model kerja yang cepat untuk mendapat maklum balas pengguna awal ialah…", ["Prototaip", "Penyahpepijatan", "Penyulitan", "Pengarkiban"], "Pengguna mencuba prototaip dan memberitahu apa yang perlu diubah."),
  ]),
 ], quiz=[
    Q("A feasibility study checks…", ["Whether the project is worth doing (cost, technical, time)", "How fast users type", "The colour of the screens", "Which printer to buy"], 0, "It happens during planning.",
      "Kajian kebolehlaksanaan menyemak…", ["Sama ada projek berbaloi dilakukan (kos, teknikal, masa)", "Sepantas mana pengguna menaip", "Warna skrin", "Pencetak mana untuk dibeli"], "Ia berlaku semasa perancangan."),
    Q("User acceptance testing is done by…", ["The end users", "The hardware supplier", "The compiler", "Nobody"], 0, "Users confirm the system does what they need.",
      "Ujian penerimaan pengguna dilakukan oleh…", ["Pengguna akhir", "Pembekal perkakasan", "Pengkompil", "Tiada sesiapa"], "Pengguna mengesahkan sistem melakukan apa yang mereka perlukan."),
    Q("System documentation is needed so that…", ["Others can use and maintain the system", "The system runs faster", "No testing is needed", "Users need no training"], 0, "Manuals and technical notes outlive the original team.",
      "Dokumentasi sistem diperlukan supaya…", ["Orang lain boleh menggunakan dan menyelenggara sistem", "Sistem berjalan lebih laju", "Tiada pengujian diperlukan", "Pengguna tidak perlu latihan"], "Manual dan nota teknikal kekal walaupun pasukan asal tiada."),
    Q("Which is NOT an SDLC phase?", ["Advertising", "Analysis", "Design", "Maintenance"], 0, "Advertising is marketing, not system development.",
      "Antara berikut, yang manakah BUKAN fasa SDLC?", ["Pengiklanan", "Analisis", "Reka bentuk", "Penyelenggaraan"], "Pengiklanan ialah pemasaran, bukan pembangunan sistem."),
    Q("Phased conversion…", ["Brings in the new system one part at a time", "Switches everything on one day", "Runs two systems forever", "Never uses the new system"], 0, "For example, the finance module first, then payroll.",
      "Penukaran berperingkat…", ["Memperkenalkan sistem baru satu bahagian pada satu masa", "Menukar semuanya pada satu hari", "Menjalankan dua sistem selama-lamanya", "Tidak pernah guna sistem baru"], "Contohnya, modul kewangan dahulu, kemudian gaji."),
 ]),
 dict(id=15, en=("Files, pointers & structs", "Read and write files, work with memory addresses, and group data into structs (C++)."),
      bm=("Fail, penuding & struct", "Baca dan tulis fail, guna alamat memori, dan kumpulkan data dalam struct (C++)."),
      refs=["UTM SECJ1013 Programming Technique I", "UM WIX1002 file I/O"],
      lessons=[
  (("File input and output", "Input dan output fail"), [
    Q("Which C++ header gives ifstream and ofstream?", ["<fstream>", "<iostream>", "<string>", "<cmath>"], 0, "fstream = file streams.",
      "Fail kepala C++ manakah memberi ifstream dan ofstream?", None, "fstream = aliran fail.", m=1),
    Q("What does ofstream out(\"marks.txt\"); do?", ["Opens marks.txt for writing, creating it if needed", "Reads marks.txt", "Deletes marks.txt", "Prints marks.txt on screen"], 0, "By default it starts the file empty.",
      "Apakah yang dibuat oleh ofstream out(\"marks.txt\");?", ["Membuka marks.txt untuk ditulis, menciptanya jika perlu", "Membaca marks.txt", "Memadam marks.txt", "Mencetak marks.txt ke skrin"], "Secara lalai fail itu dimulakan kosong.", m=1),
    Q("What does this loop do?", ["Adds every number in the file until the end", "Reads only the first number", "Writes numbers to the file", "Loops forever"], 0, "in >> x becomes false at the end of the file.",
      "Apakah yang dibuat oleh gelung ini?", ["Menjumlahkan setiap nombor dalam fail hingga akhir", "Membaca nombor pertama sahaja", "Menulis nombor ke fail", "Gelung tanpa henti"], "in >> x menjadi palsu di akhir fail.", qc='ifstream in("data.txt");\nint x, sum = 0;\nwhile (in >> x)\n    sum += x;', m=1),
    Q("After you finish with a file you should…", ["Close it, for example out.close();", "Delete it", "Rename it", "Restart the computer"], 0, "Closing saves buffered data and frees the file.",
      "Selepas selesai menggunakan fail, anda patut…", ["Menutupnya, contohnya out.close();", "Memadamnya", "Menamakannya semula", "Hidupkan semula komputer"], "Menutup menyimpan data penimbal dan membebaskan fail.", m=1),
    Q("In Java (UM), which class is often used to read a text file line by line?", ["Scanner", "Math", "Random", "Integer"], 0, "new Scanner(new File(\"data.txt\")) with nextLine().",
      "Dalam Java (UM), kelas manakah sering digunakan untuk membaca fail teks baris demi baris?", None, "new Scanner(new File(\"data.txt\")) dengan nextLine().", m=1),
  ]),
  (("Pointers", "Penuding"), [
    Q("After int *p;, what can p store?", ["The address of an int", "A whole number only", "A string", "A file name"], 0, "A pointer holds a memory address.",
      "Selepas int *p;, apakah yang boleh disimpan oleh p?", ["Alamat sebuah int", "Nombor bulat sahaja", "Rentetan", "Nama fail"], "Penuding menyimpan alamat memori.", m=1),
    Q("What does &x give?", ["The address of x", "The value of x doubled", "x as text", "A copy of x"], 0, "& in front of a variable is the address-of operator.",
      "Apakah yang diberi oleh &x?", ["Alamat x", "Nilai x digandakan", "x sebagai teks", "Salinan x"], "& di depan pemboleh ubah ialah operator alamat.", m=1),
    Q("What is printed?", ["9", "5", "The address of x", "0"], 0, "*p = 9 writes to the memory p points at, which is x.",
      "Apakah yang dicetak?", ["9", "5", "Alamat x", "0"], "*p = 9 menulis ke memori yang ditunjuk p, iaitu x.", qc="int x = 5;\nint *p = &x;\n*p = 9;\ncout << x;", m=1),
    Q("A pointer that points to nothing should be set to…", ["nullptr", "0.5", "\"\"", "-1"], 0, "nullptr (or NULL in older code) marks an empty pointer.",
      "Penuding yang tidak menunjuk apa-apa patut ditetapkan kepada…", None, "nullptr (atau NULL dalam kod lama) menandakan penuding kosong.", m=1),
    Q("int *a = new int[5]; creates an array…", ["On the heap, freed later with delete[] a;", "On the stack, freed automatically", "Inside a file", "That cannot be changed"], 0, "Memory from new must be returned with delete.",
      "int *a = new int[5]; mencipta tatasusunan…", ["Pada heap, dibebaskan kemudian dengan delete[] a;", "Pada stack, dibebaskan secara automatik", "Dalam fail", "Yang tidak boleh diubah"], "Memori daripada new mesti dipulangkan dengan delete.", m=1),
  ]),
  (("Structs", "Struct"), [
    Q("A struct groups…", ["Related variables of different types under one name", "Only functions", "Only arrays of int", "Files on a disk"], 0, "For example, a student's name, age and CGPA.",
      "Struct mengumpulkan…", ["Pemboleh ubah berkaitan yang berlainan jenis di bawah satu nama", "Fungsi sahaja", "Tatasusunan int sahaja", "Fail dalam cakera"], "Contohnya, nama, umur dan CGPA pelajar."),
    Q("Given the struct below and Student s;, which line sets the age?", ["s.age = 18;", "Student.age = 18;", "age.s = 18;", "s->age = 18;"], 0, "Use the dot with a struct variable.",
      "Diberi struct di bawah dan Student s;, baris manakah menetapkan umur?", None, "Guna titik dengan pemboleh ubah struct.", qc="struct Student {\n    string name;\n    int age;\n};", m=1),
    Q("Student list[30]; declares…", ["An array of 30 Student structs", "A struct with 30 fields", "30 separate programs", "A pointer to 30"], 0, "Each element list[i] is a whole Student.",
      "Student list[30]; mengisytiharkan…", ["Tatasusunan 30 struct Student", "Struct dengan 30 medan", "30 atur cara berasingan", "Penuding kepada 30"], "Setiap unsur list[i] ialah satu Student lengkap.", m=1),
    Q("What is printed?", ["Ali", "18", "Ali 18", "s.name"], 0, "The values fill the fields in order: name, then age.",
      "Apakah yang dicetak?", None, "Nilai mengisi medan mengikut urutan: name, kemudian age.", qc='Student s = {"Ali", 18};\ncout << s.name;', m=1),
    Q("With Student *p = &s;, which reads the age?", ["p->age", "p.age", "*p.age", "&p.age"], 0, "-> reaches a field through a pointer; (*p).age also works.",
      "Dengan Student *p = &s;, yang manakah membaca umur?", None, "-> mencapai medan melalui penuding; (*p).age juga boleh.", m=1),
  ]),
 ], quiz=[
    Q("Opening a file with ios::app means…", ["New data is added to the end", "The file is erased first", "The file is read only", "The file is deleted"], 0, "app = append.",
      "Membuka fail dengan ios::app bermaksud…", ["Data baru ditambah di hujung", "Fail dipadam dahulu", "Fail baca sahaja", "Fail dipadam"], "app = append (tambah di hujung).", m=1),
    Q("Dereferencing a pointer means…", ["Getting the value stored at its address", "Deleting the pointer", "Printing its address", "Making it nullptr"], 0, "*p is the value p points at.",
      "Menyahrujuk (dereference) penuding bermaksud…", ["Mendapatkan nilai yang disimpan di alamatnya", "Memadam penuding", "Mencetak alamatnya", "Menjadikannya nullptr"], "*p ialah nilai yang ditunjuk oleh p."),
    Q("Every new should be matched by…", ["A delete", "Another new", "A cout", "A return 0"], 0, "Otherwise the memory leaks.",
      "Setiap new patut dipadankan dengan…", ["Satu delete", "Satu lagi new", "Satu cout", "Satu return 0"], "Jika tidak, memori bocor.", m=1),
    Q("In C++, struct members are … by default.", ["public", "private", "protected", "static"], 0, "Unlike class, where members are private by default.",
      "Dalam C++, ahli struct adalah … secara lalai.", None, "Berbeza dengan class, yang ahlinya private secara lalai.", m=1),
    Q("Which line reads a whole line from ifstream in into string s?", ["getline(in, s);", "in >> s;", "s = in;", "read(in, s);"], 0, "in >> s stops at the first space.",
      "Baris manakah membaca satu baris penuh daripada ifstream in ke dalam string s?", None, "in >> s berhenti pada ruang pertama.", m=1),
 ]),
]

def js(v):
    return json.dumps(v, ensure_ascii=False)

def qen(q):
    d = {"q": q[0], "o": q[1], "a": q[2], "why": q[3]}
    d.update(q[7])
    return d

def qbm(q):
    d = {"q": q[4], "why": q[6]}
    if q[5]: d["o"] = q[5]
    return d

en, bm = ["// Units 11-15: syllabus topics beyond programming basics (SC015, UTM SECJ1013, UM WIX1002). Generated by tools/gen_units.py.\nMODULES.push("], ["// BM for units 11-15. Generated by tools/gen_units.py.\nObject.assign(BM_MOD, {"]
for u in UNITS:
    lessons_en = ",\n    ".join("{ title: %s, mins: 5, body: [%s] }" % (js(t[0]), ", ".join("['check', %s]" % js(qen(q)) for q in qs)) for t, qs in u["lessons"])
    en.append("{\n  id: %d, title: %s,\n  blurb: %s,\n  refs: %s,\n  lessons: [\n    %s\n  ],\n  quiz: [%s],\n}," % (u["id"], js(u["en"][0]), js(u["en"][1]), js(u["refs"]), lessons_en, ", ".join(js(qen(q)) for q in u["quiz"])))
    lessons_bm = ",\n    ".join("{ title: %s, body: [%s] }" % (js(t[1]), ", ".join("['check', %s]" % js(qbm(q)) for q in qs)) for t, qs in u["lessons"])
    bm.append("%d: {\n  title: %s,\n  blurb: %s,\n  lessons: [\n    %s\n  ],\n  quiz: [%s],\n}," % (u["id"], js(u["bm"][0]), js(u["bm"][1]), lessons_bm, ", ".join(js(qbm(q)) for q in u["quiz"])))
en.append(");\n"); bm.append("});\n")
(ROOT / "src" / "data5.js").write_text("\n".join(en))
(ROOT / "src2" / "bm3.js").write_text("\n".join(bm))
n = sum(len(qs) for u in UNITS for t, qs in u["lessons"]) + sum(len(u["quiz"]) for u in UNITS)
print("units", len(UNITS), "questions", n)
