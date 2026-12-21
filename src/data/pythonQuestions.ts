export type QuestionDifficulty = 'kolay' | 'orta' | 'zor';

export interface PythonQuestion {
  id: string;
  difficulty: QuestionDifficulty;
  topic: string;
  question: string;
  code?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export const PYTHON_QUESTIONS: PythonQuestion[] = [
  // ==================== KOLAY (20 Soru) ====================
  {
    id: 'py-e-01',
    difficulty: 'kolay',
    topic: 'Çıktı & Operatörler',
    question: 'Aşağıdaki Python kodunun çıktısı nedir?',
    code: 'print(2 ** 3)',
    options: ['6', '8', '9', '23'],
    correctIndex: 1,
    explanation: 'Python\'da `**` üs alma operatörüdür. 2 üzeri 3 = 8 sonucunu verir.',
  },
  {
    id: 'py-e-02',
    difficulty: 'kolay',
    topic: 'Veri Tipleri',
    question: '`type(3.14)` ifadesinin döndürdüğü veri tipi hangisidir?',
    options: ['int', 'str', 'float', 'bool'],
    correctIndex: 2,
    explanation: 'Ondalıklı sayılar Python\'da `float` veri tipindedir.',
  },
  {
    id: 'py-e-03',
    difficulty: 'kolay',
    topic: 'Stringler',
    question: 'Bu kod çalıştırıldığında ekrana ne yazılır?',
    code: 'dil = "Python"\nprint(len(dil))',
    options: ['5', '6', '7', 'Hata verir'],
    correctIndex: 1,
    explanation: '`len()` fonksiyonu karakter sayısını döndürür. "Python" kelimesi 6 harflidir.',
  },
  {
    id: 'py-e-04',
    difficulty: 'kolay',
    topic: 'Operatörler',
    question: 'Aşağıdaki tam sayı bölme işleminin sonucu nedir?',
    code: 'print(17 // 5)',
    options: ['3.4', '3', '2', '4'],
    correctIndex: 1,
    explanation: '`//` operatörü tam sayı bölme (floor division) yapar ve küsuratı atarak 3 döndürür.',
  },
  {
    id: 'py-e-05',
    difficulty: 'kolay',
    topic: 'Operatörler',
    question: 'Aşağıdaki mod alma işleminin çıktısı nedir?',
    code: 'print(10 % 3)',
    options: ['3', '0', '1', '3.33'],
    correctIndex: 2,
    explanation: '`%` operatörü bölmeden kalanı verir. 10\'un 3\'e bölümünden kalan 1\'dir.',
  },
  {
    id: 'py-e-06',
    difficulty: 'kolay',
    topic: 'Yorum Satırları',
    question: 'Python\'da tek satırlık yorum (comment) eklemek için hangi karakter kullanılır?',
    options: ['//', '#', '/*', '--'],
    correctIndex: 1,
    explanation: 'Python\'da tek satırlık yorumlar `#` işareti ile başlar.',
  },
  {
    id: 'py-e-07',
    difficulty: 'kolay',
    topic: 'Listeler',
    question: 'Aşağıdaki kod ekrana hangi elemanı yazdırır?',
    code: 'renkler = ["mavi", "kırmızı", "yeşil"]\nprint(renkler[0])',
    options: ['kırmızı', 'yeşil', 'mavi', '0'],
    correctIndex: 2,
    explanation: 'Python listelerinde indeksleme 0\'dan başlar. İlk eleman `renkler[0]` yani `"mavi"`dir.',
  },
  {
    id: 'py-e-08',
    difficulty: 'kolay',
    topic: 'Stringler',
    question: 'Bu kodun çıktısı nedir?',
    code: 'print("Ha" * 3)',
    options: ['Ha3', 'HaHaHa', 'Ha Ha Ha', 'TypeError'],
    correctIndex: 1,
    explanation: 'Bir stringi tam sayı ile çarpmak, o metni sayı kadar bitişik tekrarlar: `"HaHaHa"`.',
  },
  {
    id: 'py-e-09',
    difficulty: 'kolay',
    topic: 'Fonksiyonlar',
    question: 'Python\'da yeni bir fonksiyon tanımlamak için hangi anahtar kelime kullanılır?',
    options: ['function', 'func', 'def', 'define'],
    correctIndex: 2,
    explanation: 'Python\'da fonksiyonlar `def fonksiyon_adi():` söz dizimi ile tanımlanır.',
  },
  {
    id: 'py-e-10',
    difficulty: 'kolay',
    topic: 'Koşullar',
    question: 'Aşağıdaki kod bloğunun çıktısı nedir?',
    code: 'x = 12\nif x > 10:\n    print("Büyük")\nelse:\n    print("Küçük")',
    options: ['Küçük', 'Büyük', '12', 'Hiçbir şey yazmaz'],
    correctIndex: 1,
    explanation: '12 > 10 koşulu `True` olduğu için `if` bloğu çalışır ve `"Büyük"` yazdırılır.',
  },
  {
    id: 'py-e-11',
    difficulty: 'kolay',
    topic: 'Boolean',
    question: 'Aşağıdaki karşılaştırma ifadesinin sonucu nedir?',
    code: 'print(5 == 5 and 3 > 7)',
    options: ['True', 'False', 'None', '5'],
    correctIndex: 1,
    explanation: '`and` operatöründe her iki taraf da `True` olmalıdır. `3 > 7` yanlış olduğundan sonuç `False` olur.',
  },
  {
    id: 'py-e-12',
    difficulty: 'kolay',
    topic: 'Döngüler',
    question: '`range(4)` hangi sayıları üretir?',
    options: ['1, 2, 3, 4', '0, 1, 2, 3', '0, 1, 2, 3, 4', '1, 2, 3'],
    correctIndex: 1,
    explanation: '`range(4)` 0\'dan başlayıp 4 hariç olacak şekilde 0, 1, 2, 3 sayılarını üretir.',
  },
  {
    id: 'py-e-13',
    difficulty: 'kolay',
    topic: 'Listeler',
    question: 'Bir listenin sonuna yeni eleman eklemek için hangi metot kullanılır?',
    options: ['add()', 'push()', 'append()', 'insertEnd()'],
    correctIndex: 2,
    explanation: 'Listelerde sona eleman eklemek için `.append(eleman)` metodu kullanılır.',
  },
  {
    id: 'py-e-14',
    difficulty: 'kolay',
    topic: 'Veri Tipi Dönüşümü',
    question: 'Bu kod çalıştırıldığında ekrana ne yazılır?',
    code: 'print(int("42") + 8)',
    options: ['"428"', '50', '428', 'ValueError'],
    correctIndex: 1,
    explanation: '`int("42")` metni 42 tam sayısına dönüştürür; 42 + 8 = 50 olur.',
  },
  {
    id: 'py-e-15',
    difficulty: 'kolay',
    topic: 'Stringler',
    question: 'Aşağıdaki kodun çıktısı nedir?',
    code: 'ad = "ankara"\nprint(ad.upper())',
    options: ['Ankara', 'ANKARA', 'ankara', 'ANKAR'],
    correctIndex: 1,
    explanation: '`.upper()` metodu tüm harfleri büyük harfe çevirir: `"ANKARA"`.',
  },
  {
    id: 'py-e-16',
    difficulty: 'kolay',
    topic: 'Listeler',
    question: 'Aşağıdaki kodun çıktısı nedir?',
    code: 'sayilar = [10, 20, 30, 40]\nprint(sayilar[-1])',
    options: ['10', '30', '40', 'IndexError'],
    correctIndex: 2,
    explanation: 'Negatif indeks `-1` listenin en son elemanını ifade eder: `40`.',
  },
  {
    id: 'py-e-17',
    difficulty: 'kolay',
    topic: 'Veri Yapıları',
    question: 'Python\'da boş bir sözlük (dictionary) nasıl oluşturulur?',
    options: ['[]', '()', '{}', '<>'],
    correctIndex: 2,
    explanation: 'Süslü parantezler `{}` boş bir sözlük (`dict`) oluşturur.',
  },
  {
    id: 'py-e-18',
    difficulty: 'kolay',
    topic: 'Girdi',
    question: '`input()` fonksiyonu kullanıcıdan aldığı veriyi varsayılan olarak hangi tipte döndürür?',
    options: ['int', 'str', 'float', 'list'],
    correctIndex: 1,
    explanation: '`input()` kullanıcı sayı yazsa bile her zaman metin (`str`) döndürür.',
  },
  {
    id: 'py-e-19',
    difficulty: 'kolay',
    topic: 'Boolean',
    question: 'Aşağıdaki ifadenin sonucu nedir?',
    code: 'print(not False)',
    options: ['False', 'True', '0', 'None'],
    correctIndex: 1,
    explanation: '`not` operatörü mantıksal değeri tersine çevirir. `not False` sonucu `True`dur.',
  },
  {
    id: 'py-e-20',
    difficulty: 'kolay',
    topic: 'Değişkenler',
    question: 'Hangisi Python\'da geçersiz (hatalı) bir değişken adıdır?',
    options: ['oyuncu_1', '_puan', '2inci_seviye', 'toplamPuan'],
    correctIndex: 2,
    explanation: 'Python\'da değişken adları rakam ile başlayamaz (`2inci_seviye` geçersizdir).',
  },

  // ==================== ORTA (18 Soru) ====================
  {
    id: 'py-m-01',
    difficulty: 'orta',
    topic: 'Dilimleme (Slicing)',
    question: 'Aşağıdaki kod ekrana ne yazdırır?',
    code: 'kelime = "KODLAMA"\nprint(kelime[1:4])',
    options: ['KOD', 'ODL', 'ODLA', 'DLA'],
    correctIndex: 1,
    explanation: '1. indeksten (`O`) başlayıp 4. indeks hariç alınır: indeks 1, 2, 3 -> `"ODL"`.',
  },
  {
    id: 'py-m-02',
    difficulty: 'orta',
    topic: 'Dilimleme (Slicing)',
    question: 'Bu kodun çıktısı nedir?',
    code: 'metin = "PYTHON"\nprint(metin[::-1])',
    options: ['PYTHON', 'NOHTYP', 'PTO', 'Hata verir'],
    correctIndex: 1,
    explanation: '`[::-1]` dilimlemesi adım olarak -1 kullanır ve stringi ters çevirir: `"NOHTYP"`.',
  },
  {
    id: 'py-m-03',
    difficulty: 'orta',
    topic: 'Sözlükler',
    question: 'Aşağıdaki kodun çıktısı nedir?',
    code: 'ulke = {"ad": "Türkiye", "seviye": 3}\nprint(ulke.get("nufus", 0))',
    options: ['None', 'KeyError', '0', '"nufus"'],
    correctIndex: 2,
    explanation: '`.get(anahtar, varsayilan)` anahtar sözlükte yoksa hata vermek yerine varsayılan değeri (`0`) döndürür.',
  },
  {
    id: 'py-m-04',
    difficulty: 'orta',
    topic: 'Kümeler (Sets)',
    question: 'Aşağıdaki kodun çıktısı nedir?',
    code: 'kume = set([1, 2, 2, 3, 3, 3])\nprint(len(kume))',
    options: ['6', '3', '2', '4'],
    correctIndex: 1,
    explanation: 'Kümeler (`set`) tekrarlayan elemanları barındırmaz. `{1, 2, 3}` olduğu için uzunluğu 3\'tür.',
  },
  {
    id: 'py-m-05',
    difficulty: 'orta',
    topic: 'Döngüler',
    question: 'Bu döngü tamamlandığında `toplam` değişkeninin değeri kaç olur?',
    code: 'toplam = 0\nfor i in range(1, 5):\n    toplam += i\nprint(toplam)',
    options: ['15', '10', '6', '14'],
    correctIndex: 1,
    explanation: '`range(1, 5)` -> 1, 2, 3, 4 üretir. Toplamları 1 + 2 + 3 + 4 = 10 olur.',
  },
  {
    id: 'py-m-06',
    difficulty: 'orta',
    topic: 'Tuple (Demet)',
    question: 'Python\'da `tuple` ile `list` arasındaki en temel fark nedir?',
    options: [
      'Tuple yalnızca sayı tutabilir',
      'Tuple sonradan değiştirilemez (immutable)',
      'Tuple içinde len() kullanılamaz',
      'Listeler indeksle erişilemez',
    ],
    correctIndex: 1,
    explanation: 'Demetler (`tuple`) oluşturulduktan sonra elemanları değiştirilemez (immutable) yapıdadır.',
  },
  {
    id: 'py-m-07',
    difficulty: 'orta',
    topic: 'String Metotları',
    question: 'Aşağıdaki kodun çıktısı nedir?',
    code: 'parcalar = "a,b,c".split(",")\nprint(len(parcalar))',
    options: ['1', '3', '5', '2'],
    correctIndex: 1,
    explanation: '`.split(",")` metni virgüllerden ayırarak `["a", "b", "c"]` listesini oluşturur; uzunluğu 3\'tür.',
  },
  {
    id: 'py-m-08',
    difficulty: 'orta',
    topic: 'Fonksiyonlar',
    question: 'Aşağıdaki fonksiyon çağrısının sonucu nedir?',
    code: 'def carp(a, b=2):\n    return a * b\nprint(carp(5))',
    options: ['5', '7', '10', 'TypeError'],
    correctIndex: 2,
    explanation: '`b` için varsayılan değer 2 olduğundan `carp(5)` çağrısı `5 * 2 = 10` döndürür.',
  },
  {
    id: 'py-m-09',
    difficulty: 'orta',
    topic: 'Döngü Kontrolü',
    question: 'Bu kod ekrana hangi sayıları yazdırır?',
    code: 'for i in range(5):\n    if i == 3:\n        break\n    print(i, end=" ")',
    options: ['0 1 2 3', '0 1 2', '0 1 2 4', '1 2 3'],
    correctIndex: 1,
    explanation: '`i == 3` olduğunda `break` döngüyü tamamen sonlandırır; yalnızca `0 1 2` yazdırılır.',
  },
  {
    id: 'py-m-10',
    difficulty: 'orta',
    topic: 'Listeler',
    question: 'Aşağıdaki kod çalıştırıldığında ekrana ne yazılır?',
    code: 'a = [1, 2, 3]\na.pop()\nprint(a)',
    options: ['[2, 3]', '[1, 2]', '[1, 3]', '[]'],
    correctIndex: 1,
    explanation: 'Argümansız `.pop()` listenin son elemanını çıkarır. Kalan liste `[1, 2]` olur.',
  },
  {
    id: 'py-m-11',
    difficulty: 'orta',
    topic: 'String Metotları',
    question: 'Aşağıdaki kodun çıktısı nedir?',
    code: 'print("-".join(["py", "fetih", "2026"]))',
    options: ['py-fetih-2026', '-py-fetih-2026', 'pyfetih2026', '["py-fetih-2026"]'],
    correctIndex: 0,
    explanation: '`"-".join(...)` listedeki stringleri aralarına `-` koyarak birleştirir.',
  },
  {
    id: 'py-m-12',
    difficulty: 'orta',
    topic: 'Üyelik Operatörü',
    question: 'Aşağıdaki ifadenin çıktısı nedir?',
    code: 'print("py" in "python")',
    options: ['False', 'True', '0', '2'],
    correctIndex: 1,
    explanation: '`"py"` alt metni `"python"` içinde geçtiği için `in` operatörü `True` döndürür.',
  },
  {
    id: 'py-m-13',
    difficulty: 'orta',
    topic: 'Hata Yönetimi',
    question: 'Python\'da hata yakalamak için kullanılan blok çifti hangisidir?',
    options: ['try / catch', 'try / except', 'catch / finally', 'error / handle'],
    correctIndex: 1,
    explanation: 'Python\'da istisnalar `try:` ve `except:` bloklarıyla yakalanır.',
  },
  {
    id: 'py-m-14',
    difficulty: 'orta',
    topic: 'Fonksiyonlar',
    question: '`return` ifadesi olmayan bir Python fonksiyonu çağrıldığında ne döndürür?',
    options: ['0', 'False', '""', 'None'],
    correctIndex: 3,
    explanation: 'Açık bir `return` değeri belirtilmeyen fonksiyonlar otomatik olarak `None` döndürür.',
  },
  {
    id: 'py-m-15',
    difficulty: 'orta',
    topic: 'Gömülü Fonksiyonlar',
    question: 'Aşağıdaki kodun çıktısı nedir?',
    code: 'print(sum([4, 6, 10]) / 2)',
    options: ['10', '10.0', '20', '20.0'],
    correctIndex: 1,
    explanation: '`sum` 20 döndürür. Tek `/` bölme operatörü Python 3\'te her zaman `float` döndürür: `10.0`.',
  },
  {
    id: 'py-m-16',
    difficulty: 'orta',
    topic: 'Döngü Kontrolü',
    question: 'Bu kod çalıştırıldığında kaç satır çıktı üretir?',
    code: 'for i in range(4):\n    if i == 2:\n        continue\n    print(i)',
    options: ['2', '3', '4', '1'],
    correctIndex: 1,
    explanation: '`continue` yalnızca `i == 2` adımını atlar; 0, 1 ve 3 olmak üzere 3 satır yazdırılır.',
  },
  {
    id: 'py-m-17',
    difficulty: 'orta',
    topic: 'Sözlükler',
    question: 'Aşağıdaki kodun çıktısı nedir?',
    code: 'd = {"a": 1, "b": 2}\nd["c"] = 3\nprint(len(d))',
    options: ['2', '3', '6', 'KeyError'],
    correctIndex: 1,
    explanation: 'Sözlüğe yeni `"c"` anahtarı eklendiği için toplam 3 anahtar-değer çifti olur.',
  },
  {
    id: 'py-m-18',
    difficulty: 'orta',
    topic: 'Stringler',
    question: 'Aşağıdaki f-string ifadesinin çıktısı nedir?',
    code: 'seviye = 4\nprint(f"Lv.{seviye * 2}")',
    options: ['Lv.seviye * 2', 'Lv.8', 'Lv.42', 'SyntaxError'],
    correctIndex: 1,
    explanation: 'f-string içinde süslü parantezdeki ifade hesaplanır: `4 * 2 = 8`, çıktı `"Lv.8"` olur.',
  },

  // ==================== ZOR (12 Soru — Uzak Sefer & Kale Kuşatması) ====================
  {
    id: 'py-h-01',
    difficulty: 'zor',
    topic: 'List Comprehension',
    question: 'Aşağıdaki list comprehension ifadesinin çıktısı nedir?',
    code: 'sonuc = [x * 2 for x in range(4) if x % 2 == 1]\nprint(sonuc)',
    options: ['[0, 2, 4, 6]', '[2, 6]', '[1, 3]', '[2, 4]'],
    correctIndex: 1,
    explanation: '`range(4)` içindeki tek sayılar `1` ve `3`tür. 2 ile çarpıldıklarında `[2, 6]` elde edilir.',
  },
  {
    id: 'py-h-02',
    difficulty: 'zor',
    topic: 'Referans & Kopyalama',
    question: 'Aşağıdaki kodun çıktısı nedir?',
    code: 'a = [1, 2]\nb = a\nb.append(3)\nprint(len(a))',
    options: ['2', '3', '1', 'Hata verir'],
    correctIndex: 1,
    explanation: '`b = a` listeyi kopyalamaz, aynı bellek referansını paylaşır. `b.append(3)` `a` listesini de değiştirir.',
  },
  {
    id: 'py-h-03',
    difficulty: 'zor',
    topic: 'Lambda Fonksiyonu',
    question: 'Bu kod çalıştırıldığında ekrana ne yazılır?',
    code: 'kare = lambda x: x * x\nprint(kare(4) + 1)',
    options: ['9', '16', '17', 'SyntaxError'],
    correctIndex: 2,
    explanation: '`kare(4)` 16 döndürür, 1 eklendiğinde sonuç 17 olur.',
  },
  {
    id: 'py-h-04',
    difficulty: 'zor',
    topic: 'Küme İşlemleri',
    question: 'Aşağıdaki küme kesişimi işleminin sonucu nedir?',
    code: 'print({1, 2, 3} & {2, 3, 4})',
    options: ['{1, 2, 3, 4}', '{2, 3}', '{1, 4}', 'True'],
    correctIndex: 1,
    explanation: 'Kümelerde `&` operatörü ortak elemanları (kesişim) verir: `{2, 3}`.',
  },
  {
    id: 'py-h-05',
    difficulty: 'zor',
    topic: 'Zip & Liste',
    question: 'Aşağıdaki kodun çıktısı nedir?',
    code: 'a = [1, 2, 3]\nb = [10, 20]\nprint(len(list(zip(a, b))))',
    options: ['3', '2', '5', 'ValueError'],
    correctIndex: 1,
    explanation: '`zip()` en kısa iterable uzunluğunda durur. `[(1, 10), (2, 20)]` oluştuğu için uzunluğu 2\'dir.',
  },
  {
    id: 'py-h-06',
    difficulty: 'zor',
    topic: 'Any / All',
    question: 'Aşağıdaki ifadenin çıktısı nedir?',
    code: 'print(all([True, 1, "py", 0]))',
    options: ['True', 'False', '0', 'TypeError'],
    correctIndex: 1,
    explanation: '`all()` tüm elemanlar truthy ise `True` döndürür. `0` falsy olduğu için sonuç `False` olur.',
  },
  {
    id: 'py-h-07',
    difficulty: 'zor',
    topic: 'Argüman Açma (*args)',
    question: 'Aşağıdaki kodun çıktısı nedir?',
    code: 'def topla(*sayilar):\n    return sum(sayilar)\nprint(topla(2, 4, 6))',
    options: ['(2, 4, 6)', '12', '6', 'TypeError'],
    correctIndex: 1,
    explanation: '`*sayilar` tüm konumsal argümanları bir tuple içinde toplar: `sum((2, 4, 6)) = 12`.',
  },
  {
    id: 'py-h-08',
    difficulty: 'zor',
    topic: 'Sözlük Anlatımı',
    question: 'Bu kodun çıktısı nedir?',
    code: 'd = {k: k * k for k in range(3)}\nprint(d[2])',
    options: ['2', '4', '9', 'KeyError'],
    correctIndex: 1,
    explanation: '`d` sözlüğü `{0: 0, 1: 1, 2: 4}` şeklinde oluşur, dolayısıyla `d[2]` değeri `4`tür.',
  },
  {
    id: 'py-h-09',
    difficulty: 'zor',
    topic: 'Enumerate',
    question: 'Aşağıdaki kodun çıktısı nedir?',
    code: 'for idx, val in enumerate(["A", "B"], start=1):\n    pass\nprint(idx, val)',
    options: ['1 B', '2 B', '1 A', '0 B'],
    correctIndex: 1,
    explanation: '`start=1` ile ilk eleman (1, "A"), ikinci eleman (2, "B") olur. Döngü sonunda `idx=2, val="B"`dir.',
  },
  {
    id: 'py-h-10',
    difficulty: 'zor',
    topic: 'Özyineleme (Recursion)',
    question: 'Aşağıdaki özyinelemeli fonksiyonun çıktısı nedir?',
    code: 'def f(n):\n    if n <= 1:\n        return 1\n    return n * f(n - 1)\nprint(f(4))',
    options: ['10', '16', '24', '12'],
    correctIndex: 2,
    explanation: 'Bu fonksiyon faktöriyel hesaplar: `4 * 3 * 2 * 1 = 24`.',
  },
  {
    id: 'py-h-11',
    difficulty: 'zor',
    topic: 'Sıralama',
    question: 'Aşağıdaki kodun çıktısı nedir?',
    code: 'kelimeler = ["python", "go", "rust"]\nprint(min(kelimeler, key=len))',
    options: ['python', 'go', 'rust', '2'],
    correctIndex: 1,
    explanation: '`key=len` parametresi en kısa uzunluğa sahip elemanı seçer: `"go"` (2 harf).',
  },
  {
    id: 'py-h-12',
    difficulty: 'zor',
    topic: 'Tuple Unpacking',
    question: 'Bu kodun çıktısı nedir?',
    code: 'ilk, *orta, son = [10, 20, 30, 40]\nprint(orta)',
    options: ['20', '[20, 30]', '(20, 30)', '[20, 30, 40]'],
    correctIndex: 1,
    explanation: 'Yıldızlı açma (`*orta`) aradaki tüm elemanları bir liste olarak yakalar: `[20, 30]`.',
  },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Selects a balanced set of Python questions tailored to the battle type and territory defense level.
 */
export function selectBattleQuestions(
  attackType: 'neighbor' | 'distant' | 'claim' | 'fortify',
  defenseLevel: number
): PythonQuestion[] {
  const easy = shuffle(PYTHON_QUESTIONS.filter((q) => q.difficulty === 'kolay'));
  const medium = shuffle(PYTHON_QUESTIONS.filter((q) => q.difficulty === 'orta'));
  const hard = shuffle(PYTHON_QUESTIONS.filter((q) => q.difficulty === 'zor'));

  if (attackType === 'claim') {
    return [easy[0]];
  }

  if (attackType === 'fortify') {
    return defenseLevel >= 2 ? [medium[0]] : [easy[0]];
  }

  const bonusHard = Math.max(0, defenseLevel - 1); // +1 extra question per defense fortification above 1

  if (attackType === 'neighbor') {
    const base = [easy[0], medium[0]];
    for (let i = 0; i < bonusHard && i < medium.length - 1; i++) {
      base.push(i === 0 ? medium[1] : hard[0]);
    }
    return base;
  }

  // Distant expedition: 3 questions (1 kolay, 1 orta, 1 zor) + bonus defense questions
  const base = [easy[0], medium[0], hard[0]];
  for (let i = 0; i < bonusHard && i + 1 < hard.length; i++) {
    base.push(hard[i + 1]);
  }
  return base;
}
