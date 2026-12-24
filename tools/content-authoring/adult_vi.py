"""Vietnamese lines for the ADULT who helps (parent or teacher). DRAFT translations, not reviewed.

The learner hears English. The adult reads Vietnamese: what is being said, what to do, what to check.
vi(text) returns the line, or records it as missing; validate.py fails while any line is missing.
"""
import re

MISSING = {}

PATTERNS = [
    (r"New sound: (\w+)", r"Âm mới: {0}"),
    (r"The letter (\w) makes this sound\. Listen\.", r"Chữ {0} đọc là âm này. Nghe nhé."),
    (r"The letters? (\w+) makes? the same sound as (\w+)\. Listen\.", r"{0} đọc cùng âm với {1}. Nghe nhé."),
    (r"Two letters, one sound\. The letters (\w+) make this sound\. Listen\.", r"Hai chữ, một âm. {0} đọc là âm này. Nghe nhé."),
    (r"Choose the letter(?:\(s\))? that makes? a sound you hear \((.+)\)\.", r"Nghe âm và chọn đúng chữ ({0})."),
    (r"Form the letters (.+) and (\w)\.", r"Viết đúng nét các chữ {0} và {1}."),
    (r"More sounds: (.+)", r"Thêm âm mới: {0}"),
    (r"First sounds: (.+)", r"Những âm đầu tiên: {0}"),
    (r"Read: (.+)", r"Bài đọc: {0}"),
    (r"How to write (\w(?:, \w)+)", r"Cách viết {0}"),
    (r"Letter names ([A-Z]) to ([A-Z])", r"Tên chữ cái từ {0} đến {1}"),
    (r"Say or choose the name of each letter from ([A-Z]) to ([A-Z]) when you hear it\.", r"Nghe tên và chọn đúng chữ cái từ {0} đến {1}."),
    (r"Match the capital and lower-case form of each letter from ([A-Z]) to ([A-Z])\.", r"Ghép chữ hoa với chữ thường từ {0} đến {1}."),
    (r"Copy the lower-case letters (.+) and (\w) with the right start and direction\.", r"Chép chữ thường {0} và {1}, đúng điểm bắt đầu và hướng nét."),
]

VI = {}
for _line in """
Starts at the left end of the line => Bắt đầu ở đầu dòng bên trái
Moves left to right along the line => Đi từ trái sang phải theo dòng
At the end of a line goes to the left start of the NEXT line, not back up => Hết dòng thì xuống đầu dòng DƯỚI bên trái, không quay lên
Vertical line drawn from top to bottom => Nét thẳng đứng kéo từ trên xuống
Horizontal line drawn from left to right => Nét ngang kéo từ trái sang phải
Circle drawn anticlockwise and closed => Vòng tròn vẽ ngược chiều kim đồng hồ và khép kín
Slanted line drawn top to bottom => Nét xiên kéo từ trên xuống
Letter shape is recognisable => Nhìn ra được chữ
Starts at the right point and follows the stroke direction in the cue => Bắt đầu đúng điểm và đi đúng hướng nét
Letter sits on the line; tall and short parts are different heights => Chữ nằm trên dòng kẻ; phần cao và phần thấp khác nhau
Not reversed or rotated (b/d, p/q) => Không viết ngược hay xoay chữ (b/d, p/q)
Tell print (letters and words) apart from a picture. => Phân biệt chữ in với hình vẽ.
Show where to start reading a line and which way to move: left to right. => Biết bắt đầu đọc ở đâu và đọc từ trái sang phải.
Show the return sweep: at the end of a line, go to the left start of the next line. => Biết xuống dòng: hết dòng thì về đầu dòng dưới bên trái.
Find the first and the last word of a line by their position. => Tìm từ đầu và từ cuối của một dòng theo vị trí.
Print: pictures, words, and where to start => Chữ in: hình, từ và chỗ bắt đầu đọc
What you will learn => Hôm nay học gì
Today you will learn where to start reading and which way to go. => Hôm nay con học đọc bắt đầu từ đâu và đi theo hướng nào.
Print and pictures => Chữ và hình
This is a picture. This is print. Print is made of letters. => Đây là hình. Đây là chữ in. Chữ in được tạo từ các chữ cái.
The learner does not need to read any word in this lesson. Point to the picture, then to the letters. => Bài này con chưa cần đọc từ nào. Chỉ vào hình, rồi chỉ vào chữ.
Which way do we go? => Đọc theo hướng nào?
Start at the green dot on the left. Go to the right. At the end of the line, go down to the next line and start on the left again. => Bắt đầu ở chấm xanh bên trái, đi sang phải. Hết dòng thì xuống dòng dưới và bắt đầu lại từ bên trái.
Move your finger under the words while you say the line. Let the learner do it after you. => Đưa ngón tay dưới các từ khi đọc dòng chữ. Sau đó để con làm theo.
Listen and watch => Nghe và nhìn theo
Listen, and watch the words. => Nghe và nhìn theo từng từ.
Read slowly: 'The dog sat on a log.' Touch each word as you say it. => Đọc chậm: 'The dog sat on a log.' Đọc đến từ nào chỉ vào từ đó.
Your turn: touch each word => Đến lượt con: chạm từng từ
Touch each word. Start at the green dot. => Chạm từng từ. Bắt đầu ở chấm xanh.
Which one is print? => Cái nào là chữ in?
Where do you start reading this line? Tap the place. => Đọc dòng này bắt đầu ở đâu? Chạm vào chỗ đó.
Touch the words in the order you read them. => Chạm các từ theo đúng thứ tự đọc.
Which word do you read first? Tap it. => Từ nào đọc trước tiên? Chạm vào từ đó.
You finished the top line. Where do you go next? Tap the place. => Con vừa đọc hết dòng trên. Tiếp theo đi đến đâu? Chạm vào chỗ đó.
Which word do you read last? Tap it. => Từ nào đọc cuối cùng? Chạm vào từ đó.
Draw a line under each line of words. Start at the green dot. => Vẽ một đường dưới mỗi dòng chữ. Bắt đầu ở chấm xanh.
Guided practice => Làm cùng nhau
Independent practice => Tự làm
Show it with a pencil => Vẽ đường đọc
You finished the top line. There is one more line below. Where do you go next? Tap the place. => Con vừa đọc hết dòng trên. Bên dưới còn một dòng nữa. Tiếp theo đi đến đâu? Chạm vào chỗ đó.
Check what you learned => Kiểm tra lại
Summary and next step => Tổng kết
Well done! You finished this lesson. => Giỏi lắm! Con đã học xong bài này.
Tell one letter from a word. => Phân biệt một chữ cái với một từ.
Tell a word from a sentence. => Phân biệt một từ với một câu.
Name the marks that end a sentence: period (.), question mark (?), exclamation mark (!). => Gọi tên các dấu kết thúc câu: dấu chấm (.), dấu hỏi (?), dấu than (!).
Count the words in a short sentence by their spaces. => Đếm số từ trong câu ngắn nhờ các khoảng trắng.
Draw the pre-writing strokes: vertical line, horizontal line, circle, slanted line. => Vẽ các nét chuẩn bị viết: nét đứng, nét ngang, vòng tròn, nét xiên.
Letters, words and sentences => Chữ cái, từ và câu
Today you will learn about letters, words and sentences. => Hôm nay con học về chữ cái, từ và câu.
Letter, word, sentence => Chữ cái, từ, câu
This is one letter. This is a word: letters with a space on each side. Some words have only one letter, like a and I. This is a sentence: words that say a whole idea. It starts with a capital letter and ends with a mark. => Đây là một chữ cái. Đây là một từ: các chữ có khoảng trắng hai bên. Có từ chỉ gồm một chữ, như a và I. Đây là một câu: các từ nói trọn một ý, bắt đầu bằng chữ hoa và kết thúc bằng dấu câu.
Show the spaces with your finger. One letter can be a word when it stands alone: a, I. => Chỉ vào các khoảng trắng. Một chữ cái đứng riêng cũng có thể là một từ: a, I.
Marks that end a sentence => Dấu kết thúc câu
Three marks can end a sentence: a period, a question mark and an exclamation mark. Listen to each sentence. => Có ba dấu kết thúc câu: dấu chấm, dấu hỏi và dấu than. Nghe từng câu nhé.
A period tells something. A question mark asks. An exclamation mark shows strong feeling. Change your voice for each one. => Dấu chấm để kể, dấu hỏi để hỏi, dấu than để nói mạnh. Đổi giọng đọc cho từng dấu.
Count the words => Đếm từ
Point to the first word and say one. Move to the next word and say two. Move to the next word and say three. => Chỉ vào từ thứ nhất, nói một. Sang từ kế tiếp, nói hai. Sang từ kế tiếp nữa, nói ba.
Lines and circles for writing => Nét cơ bản để tập viết
Watch each line. Then trace it with your finger. => Xem từng nét, rồi tô theo bằng ngón tay.
Down: top to bottom. Across: left to right. Circle: go round to the left and close it. Slant: top to bottom. => Nét đứng: trên xuống. Nét ngang: trái sang phải. Vòng tròn: vòng sang trái rồi khép lại. Nét xiên: trên xuống.
Which one is ONE letter? => Cái nào là MỘT chữ cái?
Which one is ONE word? => Cái nào là MỘT từ?
Which one is a sentence? => Cái nào là một câu?
Which marks can end a sentence? => Những dấu nào có thể kết thúc câu? (chọn tất cả)
How many words are in this line? => Dòng này có mấy từ?
Which sentence starts with a capital letter? => Câu nào bắt đầu bằng chữ hoa?
Match each one to its name: a letter, a word, or a sentence. => Ghép mỗi mục với tên của nó: a letter (chữ cái), a word (từ), a sentence (câu). Đọc giúp con ba tên này.
Listen to the sentence. Which mark goes at the end? => Nghe câu. Cuối câu là dấu nào?
Draw each line and circle. Do it slowly. => Vẽ từng nét và vòng tròn, vẽ chậm.
Warm-up => Khởi động: ôn bài cũ
Pre-writing => Tập nét
Tell look-alike letters apart (b and d, and others). => Phân biệt các chữ dễ nhầm (b và d...).
Letter names and shapes: A to M => Tên và hình chữ cái: A đến M
Every letter has a name, a capital form and a small form. Today: A to M. => Mỗi chữ cái có tên, có chữ hoa và chữ thường. Hôm nay: A đến M.
Tap a letter to hear its name. Look at the capital letter and the small letter. => Chạm vào chữ để nghe tên. Nhìn chữ hoa và chữ thường.
These are the letter NAMES. The sounds the letters make in words come later, in Stage 01. => Đây là TÊN chữ cái. Âm của chữ khi đọc từ sẽ học ở Stage 01.
Look-alike letters: b and d => Hai chữ dễ nhầm: b và d
b and d look alike. For b, draw the line first, then the bump. For d, draw the round part first, then the line. => b và d trông giống nhau. Chữ b: vẽ nét thẳng trước, rồi nét cong. Chữ d: vẽ nét tròn trước, rồi nét thẳng.
Watch how to write the letter. Then trace it with your finger. => Xem cách viết chữ, rồi tô theo bằng ngón tay.
Say each step aloud while the learner traces. Check the start point and the direction first, the shape second. => Đọc to từng bước khi con tô chữ. Xem điểm bắt đầu và hướng nét trước, hình chữ sau.
Look at this capital letter. Tap its small letter. => Nhìn chữ hoa này. Chạm vào chữ thường của nó.
Match each capital letter to its small letter. => Ghép mỗi chữ hoa với chữ thường.
Listen. Tap the letter you hear. => Nghe tên chữ rồi chạm vào chữ đó.
Look at this letter. Tap its small form. => Nhìn chữ này. Chạm vào chữ thường của nó.
Look at this letter. Tap its capital form. => Nhìn chữ này. Chạm vào chữ hoa của nó.
Put the letters in alphabet order. => Xếp các chữ theo thứ tự bảng chữ cái.
Which letter comes next? => Chữ nào đến tiếp theo?
Write each letter three times. Say the steps as you write. => Viết mỗi chữ ba lần. Vừa viết vừa nói các bước.
Write the letters => Viết chữ
Put letters in alphabet order and say which letter comes before, after or between others. => Xếp chữ theo thứ tự và nói chữ nào đứng trước, sau hoặc ở giữa.
Letter names and shapes: N to Z, and the alphabet in order => Tên và hình chữ cái: N đến Z, và thứ tự bảng chữ cái
Today: the letters N to Z, and the whole alphabet in order. => Hôm nay: chữ N đến Z và cả bảng chữ cái theo thứ tự.
p and q look alike: compare them side by side. These are the letter names, not the sounds. => p và q dễ nhầm: đặt cạnh nhau để so sánh. Đây là tên chữ, chưa phải âm.
The alphabet in order => Bảng chữ cái theo thứ tự
Say the letters in order. To find what comes after a letter, say the letters up to it, then say the next one. => Đọc các chữ theo thứ tự. Muốn biết chữ nào đứng sau, đọc đến chữ đó rồi đọc tiếp.
Which letter goes in the space? => Chữ nào nằm ở chỗ trống?
Which letter is the LAST letter of the alphabet? => Chữ nào là chữ CUỐI CÙNG của bảng chữ cái?
Starts at the right point and follows the stroke order in the cue => Bắt đầu đúng điểm và đúng thứ tự nét
Shape is clear and closed or open where it should be => Hình chữ rõ, chỗ cần khép thì khép, cần hở thì hở
Sits on the line; tall letters (b d f h k l t) are taller than short letters => Chữ nằm trên dòng; chữ cao (b d f h k l t) cao hơn chữ thấp
Not reversed (b/d, p/q, s, g, j) => Không viết ngược (b/d, p/q, s, g, j)
Every sound in the word has a letter (no missing sound) => Mỗi âm trong từ đều có chữ (không thiếu âm)
Letters are in the right order => Các chữ đúng thứ tự
Taught codes are used for each sound (e.g. c or k for /k/ as in the word) => Dùng đúng chữ đã học cho mỗi âm
Letters are readable and not reversed => Chữ dễ đọc, không bị ngược
Starts with a capital letter (and names have a capital) => Đầu câu viết hoa (tên riêng cũng viết hoa)
Spaces between words => Có khoảng trắng giữa các từ
Ends with the right mark => Cuối câu có đúng dấu câu
All words spelled correctly (tricky words learned by heart) => Đánh vần đúng mọi từ (từ đặc biệt thì học thuộc)
Letters are readable => Chữ dễ đọc
Says one complete idea that makes sense => Câu nói trọn một ý và có nghĩa
Capital letter at the start => Đầu câu viết hoa
End mark => Có dấu kết thúc câu
Words from the bank spelled correctly => Viết đúng các từ lấy từ khung gợi ý
Learn the sound of each new letter: hear it, say it, and find it in a word. => Học âm của từng chữ mới: nghe, nói theo và tìm âm đó trong từ.
Blend sounds from left to right to read the words at, sat, pat, tap and sap. => Ghép âm từ trái sang phải để đọc các từ at, sat, pat, tap, sap.
Segment words into sounds and spell them with letters (at, sat, pat, tap, sap). => Tách từ thành từng âm và đánh vần bằng chữ (at, sat, pat, tap, sap).
Letters make sounds. Today you will learn four sounds and read your first words. => Mỗi chữ có một âm. Hôm nay con học bốn âm và đọc những từ đầu tiên.
Where do you start reading this word? Tap the place. => Đọc từ này bắt đầu ở đâu? Chạm vào chỗ đó.
Teeth close together, tongue behind the top teeth, air hisses. No voice. Can be held: ssss. => Hai hàm răng gần khép, lưỡi sau răng trên, hơi xì ra. Không rung cổ họng. Kéo dài được: ssss.
Mouth open wide, jaw drops, tongue low. Short vowel. => Miệng mở rộng, hàm hạ xuống, lưỡi thấp. Âm ngắn.
Tongue tip taps behind the top teeth, small puff of air. No voice. Clip it: no 'tuh'. => Đầu lưỡi chạm sau răng trên rồi bật nhẹ hơi. Không rung cổ họng. Nói thật gọn, không thêm 'ơ'.
Lips together, pop them open with a puff of air. No voice. Clip it: no 'puh'. => Mím môi rồi bật hơi. Không rung cổ họng. Nói thật gọn, không thêm 'ơ'.
How to write the letters => Cách viết các chữ
Listen: sounds, then the word => Nghe từng âm, rồi nghe cả từ
Listen to the sounds one by one. Then listen to the whole word. => Nghe từng âm một, rồi nghe cả từ.
Say the sounds one at a time without adding 'uh', then say the whole word. The learner only listens here. => Nói từng âm, không thêm 'ơ', rồi nói cả từ. Ở bước này con chỉ nghe.
Blend the sounds => Ghép âm thành từ
Touch each letter and say its sound. Then slide the sounds together and say the word. => Chạm từng chữ và nói âm của nó. Rồi trượt các âm lại với nhau và nói cả từ.
To spell, go the other way: say the word, say each sound, then write one letter (or one pair of letters) for each sound. => Khi đánh vần thì làm ngược lại: nói từ, nói từng âm, rồi viết một chữ (hoặc một cặp chữ) cho mỗi âm.
Listen. Tap the letter that makes this sound. => Nghe âm rồi chạm vào chữ đọc ra âm đó.
Match each letter to the word that starts with that sound. => Ghép mỗi chữ với từ bắt đầu bằng âm của chữ đó.
Listen. Build the word you hear. => Nghe từ rồi ghép các chữ thành từ đó.
Which word starts with this sound? => Từ nào bắt đầu bằng âm này?
Which word ends with this sound? => Từ nào kết thúc bằng âm này?
Which word rhymes with this word? => Từ nào cùng vần với từ này?
Tap ALL the words that end with this sound. => Chạm vào TẤT CẢ các từ kết thúc bằng âm này.
Listen. Tap the word you hear. => Nghe rồi chạm vào từ con nghe được.
Listen. Spell the word you hear. => Nghe rồi đánh vần từ con nghe được.
Read the text by yourself first. Then listen to check. => Con tự đọc trước. Sau đó nghe để kiểm tra lại.
Who sat? Tap the name. => Ai đã ngồi? Chạm vào tên.
Read the text first. Then listen to each question. => Đọc bài trước, rồi nghe từng câu hỏi.
Read the caption => Đọc câu
Listen to each word. Then write it. => Nghe từng từ rồi viết.
Write => Viết
Blend to read CVC words made from s a t p i n m d. => Ghép âm để đọc từ ba chữ tạo từ s a t p i n m d.
Segment and spell CVC words made from s a t p i n m d. => Tách âm và đánh vần từ ba chữ tạo từ s a t p i n m d.
Read the tricky word 'a' and a short illustrated passage. => Đọc từ đặc biệt 'a' và một đoạn ngắn.
Today you will learn four more sounds and read your first story. => Hôm nay con học thêm bốn âm và đọc câu chuyện đầu tiên.
Mouth slightly open, tongue high and forward, relaxed. Short vowel. => Miệng hé mở, lưỡi nâng cao về phía trước, thả lỏng. Âm ngắn.
Tongue tip behind the top teeth, voice comes out through the nose. Can be held. => Đầu lưỡi sau răng trên, tiếng ra đằng mũi. Kéo dài được.
Lips closed, hum through the nose. Can be held. => Mím môi, ngân ra đằng mũi. Kéo dài được.
Tongue tip behind the top teeth, voiced tap. Clip it: no 'duh'. => Đầu lưỡi sau răng trên, bật ra có rung cổ họng. Nói gọn, không thêm 'ơ'.
Tricky words => Từ đặc biệt
Some words have a part that does not follow the sounds you know. We mark that part with a heart and learn the whole word by heart. => Có từ có phần không đọc theo âm đã học. Phần đó được đánh dấu trái tim, và ta học thuộc cả từ.
Point to the heart letters: this part must be remembered. The other letters say the sounds already taught. => Chỉ vào chữ có trái tim: phần này phải nhớ. Các chữ còn lại đọc theo âm đã học.
Match each letter to the word that has that sound. => Ghép mỗi chữ với từ có âm của chữ đó.
Tap ALL the words that have this sound in the middle. => Chạm vào TẤT CẢ các từ có âm này ở giữa.
Who sat in a pan? => Ai ngồi trong cái chảo?
Where did Dad sit? => Bố ngồi ở đâu?
Who sat and sat? => Ai cứ ngồi mãi?
Read the passage => Đọc đoạn văn
Which word has this sound in the middle? => Từ nào có âm này ở giữa?
Learn the sound of each new letter: hear it, say it, and find it in a word. Know that c and k make the same sound. => Học âm của từng chữ mới: nghe, nói theo và tìm âm đó trong từ. Biết c và k đọc cùng một âm.
Read and spell CVC words with the letters taught so far. => Đọc và đánh vần từ ba chữ bằng các chữ đã học.
Read the tricky words 'I' and 'the', and a four-sentence passage. => Đọc từ đặc biệt 'I', 'the' và một đoạn bốn câu.
Write a short dictated sentence with a capital letter and an end mark. => Nghe và viết một câu ngắn, có chữ hoa đầu câu và dấu cuối câu.
Today you will learn four more letters. Two of them make the same sound. You will also write a sentence. => Hôm nay con học thêm bốn chữ. Hai chữ trong đó đọc cùng một âm. Con cũng sẽ viết một câu.
Back of the tongue lifts to the roof of the mouth, voiced pop. Clip it. => Cuống lưỡi nâng chạm vòm miệng rồi bật ra, có rung cổ họng. Nói gọn.
Mouth open, tongue low and back, lips relaxed (not rounded). Short vowel; accent variants such as [ɔ] in dog/log/fog are accepted. => Miệng mở, lưỡi thấp và lùi về sau, môi thả lỏng, không tròn môi. Âm ngắn. Giọng vùng miền ở dog, log, fog có thể khác một chút, vẫn chấp nhận.
Back of the tongue lifts to the roof of the mouth, no voice, puff of air. Clip it. => Cuống lưỡi nâng chạm vòm miệng rồi bật hơi, không rung cổ họng. Nói gọn.
Same sound as c. Clip it. => Cùng âm với c. Nói gọn.
Which letters can make this sound? => Những chữ nào đọc được âm này? (chọn tất cả)
Put the words in order to make a sentence. => Xếp các từ thành một câu.
Read the sentence. Tap the word that fits. => Đọc câu. Chạm vào từ điền vào cho hợp nghĩa.
Listen. Write the sentence you hear. Start with a capital letter and end with a mark. => Nghe rồi viết câu con nghe được. Đầu câu viết hoa, cuối câu có dấu.
What did Tom get? => Tom có gì?
Where did the cat sit? => Con mèo ngồi ở đâu?
What can the dog do? => Con chó làm được gì?
Where can Tom nap? => Tom có thể ngủ ở đâu?
Listen to the sentence. Then write it. => Nghe câu rồi viết.
Read the tricky word 'to' and a four-sentence passage. => Đọc từ đặc biệt 'to' và một đoạn bốn câu.
Write a short dictated sentence. => Nghe và viết một câu ngắn.
Today you will learn four more sounds and a tricky word. Then you will read a story. => Hôm nay con học thêm bốn âm và một từ đặc biệt, rồi đọc truyện.
Mouth half open, tongue mid-front. Short vowel. => Miệng mở vừa, lưỡi ở giữa phía trước. Âm ngắn.
Mouth relaxed and half open, tongue central. Short vowel. => Miệng thả lỏng, mở vừa, lưỡi ở giữa. Âm ngắn.
Tongue pulled back and bunched, lips slightly rounded, voiced. Can be held. => Lưỡi co về phía sau, môi hơi tròn, có rung cổ họng. Kéo dài được.
Mouth open, breathe out softly like fogging a mirror. No voice. => Mở miệng, thở nhẹ ra như hà hơi lên gương. Không rung cổ họng.
What did Ted get? => Ted có gì?
What can the hen do? => Con gà mái làm được gì?
Who ran to the hen? => Ai chạy đến chỗ con gà mái?
Where did Ted and the hen sit? => Ted và con gà mái ngồi ở đâu?
Read the tricky words 'no' and 'go' and know what a comma is for. => Đọc từ đặc biệt 'no', 'go' và biết dấu phẩy để làm gì.
Read a five-sentence passage and write a dictated sentence. => Đọc một đoạn năm câu và nghe viết một câu.
Today you will learn four more sounds, two tricky words and the comma. => Hôm nay con học thêm bốn âm, hai từ đặc biệt và dấu phẩy.
Lips together, voiced pop. Clip it. => Mím môi rồi bật ra, có rung cổ họng. Nói gọn.
Top teeth rest on the bottom lip, blow air. No voice. Can be held. => Răng trên chạm môi dưới, thổi hơi. Không rung cổ họng. Kéo dài được.
Tongue tip behind the top teeth, voice flows around the sides. Can be held. => Đầu lưỡi sau răng trên, tiếng thoát ra hai bên lưỡi. Kéo dài được.
Tongue touches the roof then releases, lips slightly rounded, voiced. Clip it. => Lưỡi chạm vòm miệng rồi nhả ra, môi hơi tròn, có rung cổ họng. Nói gọn.
The comma => Dấu phẩy
This is a comma. It shows a short pause. => Đây là dấu phẩy. Gặp dấu phẩy thì ngắt nghỉ một chút.
Which one is a comma? => Dấu nào là dấu phẩy?
Tap ALL the words that start with this sound. => Chạm vào TẤT CẢ các từ bắt đầu bằng âm này.
Who got a big bag? => Ai có cái túi to?
What did Jen get? => Jen có gì?
Where did Jen and Jim sit? => Jen và Jim ngồi ở đâu?
What sat on the jam? => Con gì đậu trên hũ mứt?
Read and spell CVC words with all the single letters taught so far. => Đọc và đánh vần từ ba chữ bằng tất cả các chữ đơn đã học.
Read the tricky words he, we, me, be and a six-sentence passage. => Đọc từ đặc biệt he, we, me, be và một đoạn sáu câu.
Today you will learn five more sounds and four tricky words. Then you will read a story. => Hôm nay con học thêm năm âm và bốn từ đặc biệt, rồi đọc truyện.
Top teeth on the bottom lip, voice on (feel the buzz). Can be held. => Răng trên chạm môi dưới, có rung cổ họng. Kéo dài được.
Lips rounded, then open quickly. Voiced. => Tròn môi rồi mở nhanh. Có rung cổ họng.
Tongue high and close to the roof, voiced, glides into the vowel. Used at the start of a word here. => Lưỡi nâng cao gần vòm miệng, có rung cổ họng, lướt vào nguyên âm. Ở đây chỉ dùng ở đầu từ.
Like /s/ but with the voice on: teeth together, buzz. Can be held. => Giống âm của s nhưng có rung cổ họng, nghe như tiếng ong. Kéo dài được.
One letter, two sounds: /k/ then /s/ together. Used at the end of a word here. => Một chữ, hai âm: âm của k rồi âm của s nói liền nhau. Ở đây chỉ dùng ở cuối từ.
Tap ALL the words that end with this letter. => Chạm vào TẤT CẢ các từ kết thúc bằng chữ này.
What pet did Wes and Zed get? => Wes và Zed có con vật nào?
Where did the fox get in? => Con cáo chui vào đâu?
Who got in the van? => Ai lên xe van?
Know the second sound of the letter s at the end of a word (is, his, has, as) and read these words. => Biết âm thứ hai của chữ s ở cuối từ (is, his, has, as) và đọc được các từ này.
Read the tricky word 'was'. => Đọc từ đặc biệt 'was'.
Read an eleven-sentence story and answer questions about what happened, why, and in what order. => Đọc truyện mười một câu và trả lời: chuyện gì xảy ra, vì sao, theo thứ tự nào.
Build and write sentences with a capital letter, spaces and an end mark. => Xếp và viết câu có chữ hoa, khoảng trắng và dấu cuối câu.
Show Stage 01 skills in a mixed checkpoint (CVC reading, spelling, tricky words). => Kiểm tra tổng hợp kỹ năng Stage 01 (đọc từ, đánh vần, từ đặc biệt).
The second sound of s; reading sentences and a story (Stage 01 checkpoint) => Âm thứ hai của s; đọc câu và truyện (chốt Stage 01)
Today you will learn the second sound of the letter s. Then you will read a whole story. => Hôm nay con học âm thứ hai của chữ s, rồi đọc cả một câu chuyện.
Second sound for the letter s: /z/ (voice on). Used at the end of a word here. => Âm thứ hai của chữ s: có rung cổ họng, giống âm của z. Ở đây chỉ gặp ở cuối từ.
At the end of some words, the letter s has a second sound. Listen. => Ở cuối một số từ, chữ s có âm thứ hai. Nghe nhé.
What is the dog's name? => Con chó tên gì?
What did Rex do in the mud? => Rex làm gì trong bùn?
Why is Tom mad? => Vì sao Tom giận?
Where did Tom get Rex? => Tom cho Rex vào đâu?
Tap the sentences in the order they happened in the story. => Xếp các câu theo đúng thứ tự trong truyện.
Read the story => Đọc truyện
Write your own sentence about Rex. Say it first. Then write it. => Viết một câu của riêng con về Rex. Nói thành lời trước, rồi viết.
Check what you learned: Stage 01 checkpoint => Kiểm tra lại: chốt Stage 01
Every sound has a code (digraph counts as ONE sound) => Mỗi âm đều có chữ (hai chữ một âm thì tính là MỘT)
Uses the correct digraph for the sound (sh, ch, ck, ff, ll, ss, zz) => Dùng đúng cặp chữ cho âm (sh, ch, ck, ff, ll, ss, zz)
Letters in the right order => Các chữ đúng thứ tự
Letters readable; digraph letters are not split by a space => Chữ dễ đọc; hai chữ của một cặp viết liền nhau
Capital letter at the start and for names => Viết hoa đầu câu và tên riêng
Digraph words spelled correctly => Viết đúng các từ có cặp chữ
Tricky words spelled correctly (she, the, to, was...) => Viết đúng từ đặc biệt (she, the, to, was...)
Letters readable => Chữ dễ đọc
Know that sh and ch are two letters that make ONE sound. => Biết sh và ch là hai chữ đọc thành MỘT âm.
Choose the digraph that makes a sound you hear. => Nghe âm và chọn đúng cặp chữ.
Read CVC words that contain sh or ch. => Đọc từ ngắn có sh hoặc ch.
Count the sounds in words with a digraph and spell them. => Đếm số âm trong từ có cặp chữ và đánh vần.
Read the tricky word 'she' and a six-sentence story. => Đọc từ đặc biệt 'she' và truyện sáu câu.
Write words with sh and ch and a dictated sentence. => Viết từ có sh, ch và nghe viết một câu.
Two letters, one sound: sh and ch => Hai chữ, một âm: sh và ch
Today you will learn two pairs of letters. Each pair makes one sound. => Hôm nay con học hai cặp chữ. Mỗi cặp đọc thành một âm.
Two letters, one sound => Hai chữ, một âm
Sometimes two letters stand together and make one sound. In ship there are four letters but only three sounds. => Có khi hai chữ đứng cạnh nhau và chỉ đọc một âm. Từ ship có bốn chữ nhưng chỉ có ba âm.
Put one finger under sh: two letters, one tap, one sound. Then tap i and p. => Đặt một ngón tay dưới sh: hai chữ, một lần chạm, một âm. Rồi chạm i và p.
Lips pushed forward, teeth close, air flows. No voice. Can be held: shhh. => Chu môi, răng gần khép, hơi thổi ra. Không rung cổ họng. Kéo dài được: shhh.
Tongue touches the roof then releases with a hiss: /t/ + /ʃ/ said as one quick sound. No voice. Clip it. => Lưỡi chạm vòm miệng rồi nhả ra có tiếng xì, nói thành một âm nhanh gọn. Không rung cổ họng.
Listen. Tap the letters that make this sound. => Nghe âm rồi chạm vào chữ (hoặc cặp chữ) đọc ra âm đó.
Match the letters to the word that starts with that sound. => Ghép cặp chữ với từ bắt đầu bằng âm đó.
How many sounds are in this word? => Từ này có mấy âm?
Tap ALL the words that have these letters. => Chạm vào TẤT CẢ các từ có các chữ này.
Who got a pet fish? => Ai có con cá cảnh?
What did Mom get? => Mẹ có gì?
Where did Mom get the fish? => Mẹ cho con cá vào đâu?
Who had a chat? => Ai trò chuyện với nhau?
Know that ck, ff, ll, ss and zz are two letters that make ONE sound at the end of a short word. => Biết ck, ff, ll, ss, zz là hai chữ đọc MỘT âm ở cuối từ ngắn.
Read CVC words that end in ck, ff, ll, ss or zz. => Đọc từ ngắn kết thúc bằng ck, ff, ll, ss hoặc zz.
Count the sounds in these words and spell them with the right ending. => Đếm số âm và đánh vần đúng phần cuối từ.
Read a story that uses these words and answer questions. => Đọc truyện có các từ này và trả lời câu hỏi.
Write words with these endings and a dictated sentence. => Viết từ có các đuôi này và nghe viết một câu.
Double letters at the end: ck, ff, ll, ss, zz => Hai chữ ở cuối từ: ck, ff, ll, ss, zz
Today you will learn five more pairs of letters. They come at the end of short words. => Hôm nay con học thêm năm cặp chữ. Chúng đứng ở cuối các từ ngắn.
Two letters at the end => Hai chữ ở cuối từ
At the end of a short word, one sound is often written with two letters. The two letters make one sound. => Ở cuối từ ngắn, một âm thường được viết bằng hai chữ. Hai chữ đó chỉ đọc một âm.
This is a pattern that is often true, not a rule for every word (bus, yes and if have one letter at the end). => Đây là quy luật thường gặp, không đúng cho mọi từ (bus, yes, if chỉ có một chữ ở cuối).
Same sound as c and k. Used right after a short vowel at the end of a word. => Cùng âm với c và k. Dùng ngay sau nguyên âm ngắn ở cuối từ.
Same sound as f. Doubled letter, one sound, at the end of a short word. => Cùng âm với f. Viết hai chữ, đọc một âm, ở cuối từ ngắn.
Same sound as l. Doubled letter, one sound, at the end of a short word. => Cùng âm với l. Viết hai chữ, đọc một âm, ở cuối từ ngắn.
Same sound as s. Doubled letter, one sound, at the end of a short word. => Cùng âm với s. Viết hai chữ, đọc một âm, ở cuối từ ngắn.
Same sound as z. Doubled letter, one sound, at the end of a short word. => Cùng âm với z. Viết hai chữ, đọc một âm, ở cuối từ ngắn.
Match the letters to the word that ends with that sound. => Ghép cặp chữ với từ kết thúc bằng âm đó.
Tap ALL the words that end with two letters that are the same. => Chạm vào TẤT CẢ các từ kết thúc bằng hai chữ giống nhau.
What is on the duck? => Trên con vịt có gì?
Where did the duck sit? => Con vịt ngồi ở đâu?
Where can the duck hop? => Con vịt nhảy được ở đâu?
""".strip().split("\n"):
    _en, _vi = _line.split(" => ")
    VI[_en] = _vi


def vi(text):
    if text in VI:
        return VI[text]
    for pat, out in PATTERNS:
        m = re.fullmatch(pat, text)
        if m:
            return out.format(*m.groups())
    MISSING.setdefault(text, None)
    return None
