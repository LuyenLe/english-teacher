"""Vietnamese lines under the hints and explanations the learner hears in English. DRAFT translations, not reviewed.

Words the learner is learning stay in English. A text of several sentences is translated sentence by sentence.
vi_feedback(text) records what is missing in adult_vi.MISSING; validate.py fails while any line is missing.
"""
import re
import adult_vi

W = r"([A-Za-z]+)"
PATTERNS = [
    (rf"The word is {W}\.", "Từ đó là {0}."),
    (r"It has (\d) sounds\.", "Từ này có {0} âm."),
    (rf"The letter (\w) makes this sound, as in {W}\.", "Chữ {0} đọc là âm này, như trong từ {1}."),
    (rf"The letters (\w+) make this sound, as in {W}\.", "Hai chữ {0} đọc là âm này, như trong từ {1}."),
    (rf"The letters (\w) and (\w) make the same sound: {W}, {W}\.", "Chữ {0} và chữ {1} đọc cùng một âm: {2}, {3}."),
    (rf"The letters (\w) and (\w) can both make this sound: {W}, {W}\.", "Chữ {0} và chữ {1} đều có thể đọc là âm này: {2}, {3}."),
    (rf"You heard {W}\.", "Con vừa nghe từ {0}."),
    (rf"{W} and {W} rhyme\.", "{0} và {1} cùng vần."),
    (rf"{W} and {W} end with the same sounds\.", "{0} và {1} có phần cuối nghe giống nhau."),
    (rf"{W} and {W} start with the same sound\.", "{0} và {1} bắt đầu bằng cùng một âm."),
    (rf"The word {W} starts with this sound\.", "Từ {0} bắt đầu bằng âm này."),
    (rf"The word {W} has one beat\.", "Từ {0} có một nhịp."),
    (rf"The word {W} has two beats\.", "Từ {0} có hai nhịp."),
    (rf"The word {W} has three beats\.", "Từ {0} có ba nhịp."),
    (rf"The word {W} has three sounds\.", "Từ {0} có ba âm."),
    (rf"{W} starts with (\w+)\.", "{0} bắt đầu bằng {1}."),
    (rf"{W} ends with the letter (\w)\.", "{0} kết thúc bằng chữ {1}."),
    (rf"{W} ends with s, and here it says its buzzing sound\.", "{0} kết thúc bằng s, và ở đây s đọc là âm rung."),
    (rf"{W} ends with (\w+)\.", "{0} kết thúc bằng {1}."),
    (rf"{W} has (\w) in the middle\.", "{0} có {1} ở giữa."),
    (rf"{W} has the letters (\w+)\.", "{0} có hai chữ {1}."),
    (r"Capital (\w) pairs with (\w)\.", "Chữ hoa {0} đi với chữ thường {1}."),
    (r"The small partner of (\w) is (\w)\.", "Chữ thường của {0} là {1}."),
    (r"The capital partner of (\w) is (\w)\.", "Chữ hoa của {0} là {1}."),
    (r"The alphabet goes (.+)\.", "Thứ tự bảng chữ cái là {0}."),
    (r"The alphabet ends with (\w)\.", "Bảng chữ cái kết thúc bằng {0}."),
    (r"After (\w) comes (\w)\.", "Sau {0} là {1}."),
    (r"Earlier letters come first: (.+)\.", "Chữ nào đến trước thì xếp trước: {0}."),
    (r"This is the letter (\w)\.", "Đây là chữ {0}."),
    (r"This is the letter (\w): two humps\.", "Đây là chữ {0}: có hai cái vòm."),
    (r"This is the letter (\w): one hump\.", "Đây là chữ {0}: có một cái vòm."),
    (r"The letter (\w) starts with the same round line as the letter (\w)\.", "Chữ {0} bắt đầu bằng nét tròn giống chữ {1}."),
    (r"The letters (\w) and (\w) have a round part\.", "Chữ {0} và chữ {1} có phần tròn."),
    (r"The letter (\w) has a round part and a tall line\.", "Chữ {0} có phần tròn và một nét thẳng cao."),
    (r"The letter (\w) has a tail that goes under the line\.", "Chữ {0} có đuôi đi xuống dưới dòng kẻ."),
    (r"The letters (\w) and (\w) have a tail under the line\.", "Chữ {0} và chữ {1} có đuôi ở dưới dòng kẻ."),
    (r"The letters (\w) and (\w) have a dot\.", "Chữ {0} và chữ {1} có dấu chấm ở trên."),
    (r"The letter (\w) has a dot\.", "Chữ {0} có dấu chấm ở trên."),
    (r"The letter (\w) has two humps\.", "Chữ {0} có hai cái vòm."),
    (r"The letter (\w) has one hump\.", "Chữ {0} có một cái vòm."),
    (r"The letter (\w) has a tall line and one hump\.", "Chữ {0} có một nét thẳng cao và một cái vòm."),
    (r"The letters (\w) and (\w) have slanted lines\.", "Chữ {0} và chữ {1} có nét xiên."),
    (r"The letter (\w) has two slanted lines\.", "Chữ {0} có hai nét xiên."),
    (r"The sentence is: (.+)", "Câu đó là: {0}"),
]

VI = {}
for _line in """
Print is writing with letters. => Chữ in là chữ viết bằng các chữ cái.
Reading starts on the left side. => Đọc thì bắt đầu ở bên trái.
Which side is left? => Bên nào là bên trái?
Start on the left. => Bắt đầu từ bên trái.
Reading starts on the left side and goes to the right. => Đọc thì bắt đầu ở bên trái rồi đi sang phải.
Finish the top line first. => Đọc hết dòng trên trước.
Point to each word and count. => Chỉ vào từng từ rồi đếm.
Does the voice ask or tell? => Giọng đọc đang hỏi hay đang kể?
Look at the size and the shape. => Nhìn kích cỡ và hình dáng.
Look at the shape of each letter. => Nhìn hình dáng từng chữ.
Look for a round part. => Tìm phần tròn.
Trace each letter with your finger. => Dùng ngón tay tô theo từng chữ.
Which letter goes up to the top line? => Chữ nào cao tới dòng trên cùng?
Which letter goes below the others? => Chữ nào xuống thấp hơn các chữ khác?
Which letters go below the others? => Những chữ nào xuống thấp hơn các chữ khác?
Look above each letter. => Nhìn phía trên từng chữ.
Count the humps in each letter. => Đếm số cái vòm của từng chữ.
Look for lines that lean. => Tìm các nét nghiêng.
Say both words aloud. => Đọc to cả hai từ.
Listen to the end. => Nghe phần cuối.
Say the word slowly. => Nói từ thật chậm.
Clap once for each beat. => Vỗ tay một cái cho mỗi nhịp.
Tap Listen under each picture. => Chạm nút Nghe dưới từng tranh.
Which two end the same way? => Hai từ nào có phần cuối giống nhau?
Which two start the same way? => Hai từ nào có âm đầu giống nhau?
Say each word slowly. => Nói từng từ thật chậm.
Listen to the start. => Nghe phần đầu.
Say the alphabet slowly. => Đọc chậm bảng chữ cái.
Say the sound yourself, then look at each letter. => Con tự nói âm đó, rồi nhìn từng chữ.
Say the sound yourself, then look at the letters. => Con tự nói âm đó, rồi nhìn các chữ.
Read each word. => Đọc từng từ.
Listen for the sound. => Nghe xem có âm đó không.
Which sound do you hear first? => Con nghe âm nào đầu tiên?
Sound out each word. => Đọc từng âm của mỗi từ.
Listen to the end of the word. => Nghe phần cuối của từ.
Sound out each word and compare. => Đọc từng âm của mỗi từ rồi so sánh.
Say the word. => Nói từ đó.
Say each sound. => Nói từng âm.
Then choose a letter for each sound. => Rồi chọn một chữ cho mỗi âm.
Then choose the letters for each sound. => Rồi chọn chữ cho từng âm.
The letter x says two sounds together. => Chữ x đọc thành hai âm đi liền nhau.
Two of these letters make this sound. => Có hai chữ ở đây đọc là âm này.
A sentence starts with a capital letter and ends with a mark. => Câu bắt đầu bằng chữ hoa và kết thúc bằng dấu câu.
A sentence starts with a capital and ends with a mark. => Câu bắt đầu bằng chữ hoa và kết thúc bằng dấu câu.
Read the sentence with each word. => Đọc câu với từng từ.
Which one makes sense? => Từ nào nghe hợp nghĩa?
Say the sentence again. => Nói lại câu đó.
Count the words. => Đếm số từ.
Which happened first? => Việc nào xảy ra trước?
Which happened last? => Việc nào xảy ra sau cùng?
Tap one finger for each sound. => Gõ một ngón tay cho mỗi âm.
Two letters that make one sound are one tap. => Hai chữ đọc thành một âm thì gõ một lần.
Look for the letters in each word. => Tìm các chữ đó trong từng từ.
Miss and puff end with the same letter twice. => Miss và puff kết thúc bằng hai chữ giống nhau.
Read each sentence slowly and find the answer. => Đọc chậm từng câu và tìm câu trả lời.
Read each sentence slowly and find the name. => Đọc chậm từng câu và tìm cái tên.
Read each word, then the whole sentence. => Đọc từng từ, rồi đọc cả câu.
Look at the last two letters. => Nhìn hai chữ cuối.
Print is made of letters. => Chữ in được tạo từ các chữ cái.
A picture is not print. => Tranh không phải là chữ in.
You start at the left and move to the right. => Con bắt đầu từ bên trái rồi đi sang phải.
You read from left to right. => Con đọc từ trái sang phải.
The first word is the one on the left. => Từ đầu tiên là từ ở bên trái.
Read the top line from left to right. => Đọc dòng trên từ trái sang phải.
Then go to the left of the next line. => Rồi xuống đầu bên trái của dòng dưới.
After the end of a line, go to the left of the next line. => Hết một dòng thì xuống đầu bên trái của dòng dưới.
The last word is at the right end of the line. => Từ cuối cùng nằm ở cuối dòng bên phải.
Then read the next line. => Rồi đọc dòng dưới.
A letter is a single symbol. => Chữ cái là một ký hiệu đứng riêng.
A word is letters together with a space on each side. => Từ là các chữ cái đứng liền nhau, hai bên có khoảng trắng.
Sat is one word. => Sat là một từ.
Pig is one word. => Pig là một từ.
A sentence says a whole idea, starts with a capital letter and ends with a mark. => Câu nói trọn một ý, bắt đầu bằng chữ hoa và kết thúc bằng dấu câu.
A period, a question mark and an exclamation mark can end a sentence. => Dấu chấm, dấu hỏi và dấu chấm than có thể kết thúc câu.
There are three words. => Có ba từ.
There are four words. => Có bốn từ.
There are five words. => Có năm từ.
Look for the spaces. => Nhìn các khoảng trắng.
A sentence starts with a capital letter. => Câu bắt đầu bằng chữ hoa.
A word has a space on each side. => Hai bên mỗi từ có khoảng trắng.
This sentence asks something. => Câu này đang hỏi.
It ends with a question mark. => Câu kết thúc bằng dấu hỏi.
Capital B and lower-case b have the same name. => Chữ B hoa và chữ b thường có cùng tên.
Look for the line first, then the bump on the right. => Tìm nét thẳng trước, rồi nét cong ở bên phải.
A capital letter and its small letter have the same name. => Chữ hoa và chữ thường của nó có cùng tên.
It starts with the round part, then the line on the right. => Viết phần tròn trước, rồi nét thẳng ở bên phải.
It has a tail that goes down on the right. => Chữ này có đuôi đi xuống ở bên phải.
Its tail goes straight down. => Đuôi của nó đi thẳng xuống.
The letter e starts in the middle. => Chữ e bắt đầu ở giữa.
For the letter b, write the line first, then the bump. => Với chữ b, viết nét thẳng trước, rồi nét cong.
It has a tail under the line. => Chữ này có đuôi ở dưới dòng kẻ.
The line comes first, then the bump. => Nét thẳng trước, rồi nét cong.
They end with the same sounds. => Phần cuối nghe giống nhau.
We read the letters in a word from left to right. => Ta đọc các chữ trong từ từ trái sang phải.
Each word starts with that sound. => Từ nào cũng bắt đầu bằng âm đó.
Each word has that sound. => Từ nào cũng có âm đó.
Each word ends with that sound. => Từ nào cũng kết thúc bằng âm đó.
Look at each letter and say its sound. => Nhìn từng chữ và nói âm của nó.
Look at the letters and say each sound. => Nhìn các chữ và nói từng âm.
It is a tricky word: learn it by heart. => Đây là từ đặc biệt: con học thuộc cả từ.
The sentence says Pat sat. => Câu này nói Pat đã ngồi.
Pat is a name. => Pat là tên người.
The passage says Pam sat in a pan. => Trong bài, Pam ngồi trong cái chảo.
The passage says Dad sat in a pit. => Trong bài, Bố ngồi trong cái hố.
The passage says Dan sat and sat. => Trong bài, Dan cứ ngồi mãi.
A cot is a small bed: Tom can nap on a cot. => Cot là giường nhỏ: Tom có thể ngủ trưa trên đó.
A dog can dig. => Con chó biết đào.
The passage says Tom got a cat and a dog. => Trong bài, Tom có một con mèo và một con chó.
The passage says the cat sat on a mat. => Trong bài, con mèo ngồi trên tấm thảm.
The passage says the dog can dig. => Trong bài, con chó biết đào.
The passage says Tom can nap on a cot. => Trong bài, Tom có thể ngủ trưa trên giường nhỏ.
A cat can sit on a mat. => Con mèo có thể ngồi trên tấm thảm.
A cot or a cap cannot sit. => Cái giường hay cái mũ thì không biết ngồi.
A hen can run. => Con gà mái biết chạy.
A hum or a hut cannot run. => Tiếng ngân nga hay túp lều thì không biết chạy.
A pup can run. => Con chó con biết chạy.
'A pup can rug' does not make sense. => Câu 'A pup can rug' không có nghĩa.
'A hen can rug' does not make sense. => Câu 'A hen can rug' không có nghĩa.
The passage says Ted got a pet hen. => Trong bài, Ted có một con gà mái để nuôi.
The passage says the hen can run. => Trong bài, con gà mái biết chạy.
The passage says Ted ran to the hen. => Trong bài, Ted chạy đến chỗ con gà mái.
The passage says they sat on a rug. => Trong bài, cả hai ngồi trên tấm thảm.
A comma is a small mark with a tail. => Dấu phẩy là một dấu nhỏ có đuôi.
A hen can live in a pen. => Con gà mái có thể sống trong chuồng.
The passage says Jim got a big bag. => Trong bài, Jim có một cái túi to.
The passage says Jen got a bun, a jug, and the jam. => Trong bài, Jen có một cái bánh, một cái bình và hũ mứt.
The passage says Jen and Jim sat on the log. => Trong bài, Jen và Jim ngồi trên khúc gỗ.
The last sentence says a bug sat on the jam. => Theo câu cuối, một con bọ đậu trên mứt.
You can sit in a van. => Con có thể ngồi trong xe van.
You cannot sit in a web or in wax. => Con không thể ngồi trong mạng nhện hay trong sáp.
The passage says Wes and Zed got a pet fox. => Trong bài, Wes và Zed có một con cáo để nuôi.
The passage says he ran to a box and got in. => Trong bài, nó chạy đến cái hộp rồi chui vào.
He is the fox. => Nó là con cáo.
The passage says Wes, Zed, and the fox got in the van. => Trong bài, Wes, Zed và con cáo lên xe van.
The letter s says its second sound at the end. => Chữ s ở cuối đọc là âm thứ hai của nó.
The letter s says its buzzing sound in both. => Trong cả hai từ, chữ s đọc là âm rung.
A pig can be big. => Con lợn có thể to.
A pig is not a bug or a bag. => Con lợn không phải là con bọ hay cái túi.
Rex is a dog. => Rex là con chó.
The story says the dog is Rex. => Trong truyện, con chó tên là Rex.
The story says Rex dug and dug. => Trong truyện, Rex cứ đào mãi.
The story says the mud is on Rex, and then Tom is mad. => Trong truyện, bùn dính lên Rex, rồi Tom giận.
The story says Tom got Rex in the tub. => Trong truyện, Tom cho Rex vào bồn tắm.
Then Rex is wet. => Rồi Rex bị ướt.
First Rex dug in the mud, then Tom got Rex in the tub, and last they sat on the rug. => Đầu tiên Rex đào trong bùn, rồi Tom cho Rex vào bồn tắm, cuối cùng cả hai ngồi trên tấm thảm.
A dog can get in a tub. => Con chó có thể vào bồn tắm.
A dog cannot get in a tap. => Con chó không thể chui vào vòi nước.
We can go to a bus. => Ta có thể đi đến xe buýt.
A kid can have a red cap. => Một bạn nhỏ có thể có mũ đỏ.
The story says a ham bun was in the bag. => Trong truyện, trong túi có một cái bánh kẹp giăm bông.
The story says Dad had a nap. => Trong truyện, Bố ngủ trưa.
The pup got the bun, and then Jim was sad. => Con chó con lấy mất cái bánh, rồi Jim buồn.
The story says the man had a jam bun. => Trong truyện, người đàn ông có một cái bánh mứt.
First Jim got on the bus, then the pup got the bun, and last Jim had a bit. => Đầu tiên Jim lên xe buýt, rồi con chó con lấy cái bánh, cuối cùng Jim được ăn một miếng.
Dad can fix a van. => Bố có thể sửa xe van.
Two letters can make one sound. => Hai chữ có thể đọc thành một âm.
You can go to a shop. => Con có thể đi đến cửa hàng.
A fish can be in a dish. => Con cá có thể ở trong cái đĩa.
The story says Chad got a pet fish. => Trong truyện, Chad có một con cá để nuôi.
The story says Mom got a big dish. => Trong truyện, Mẹ lấy một cái đĩa to.
The story says she got the fish in the dish. => Trong truyện, mẹ thả con cá vào đĩa.
She put it there. => Mẹ đặt nó vào đó.
The last sentence says Chad and Mom had a chat. => Theo câu cuối, Chad và Mẹ trò chuyện.
The story says the bell is on the duck. => Trong truyện, cái chuông ở trên con vịt.
The story says the duck sat on a rock. => Trong truyện, con vịt ngồi trên tảng đá.
The story says the duck can hop on the dock. => Trong truyện, con vịt nhảy được trên cầu tàu.
""".strip().splitlines():
    _en, _vi = _line.split(" => ")
    assert _en not in VI, _en
    VI[_en] = _vi


def _one(text):
    if text in VI:
        return VI[text]
    for pat, out in PATTERNS:
        m = re.fullmatch(pat, text)
        if m:
            return out.format(*m.groups())
    return None


def vi_feedback(text):
    whole = _one(text)
    if whole:
        return whole
    parts = [(s, _one(s)) for s in re.split(r"(?<=[.!?]) (?=['A-Z])", text)]
    for s, v in parts:
        if v is None:
            adult_vi.MISSING.setdefault(s, None)
    return " ".join(v for _, v in parts) if all(v for _, v in parts) else None
