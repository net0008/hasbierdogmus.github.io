document.addEventListener('DOMContentLoaded', () => {
    const messagesContainer = document.getElementById('messages-container');
    const visitorForm = document.getElementById('visitor-form');
    const formStatus = document.getElementById('form-status');
    
    if (!messagesContainer || !visitorForm || !formStatus) return;

    // Güncel Apps Script Web App URL'si
    const scriptURL = 'https://script.google.com/macros/s/AKfycbwzE6Vp4g_cxHu80sJFc2drqHsyu2-RAsPhLw1wn1zNhvbBU8hxpmVY3iiIfuHm0feFAQ/exec';

    const loadMessages = () => {
        messagesContainer.innerHTML = `<h2 style="color: var(--navy); margin-bottom: 30px;">Paylaşılan Mesajlar</h2>
                                       <p style="color: var(--medium-gray);">Mesajlar yükleniyor...</p>`;

        fetch(scriptURL)
            .then(response => {
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                return response.json();
            })
            .then(data => {
                // Başlık hariç temizle
                messagesContainer.innerHTML = `<h2 style="color: var(--navy); margin-bottom: 30px;">Paylaşılan Mesajlar</h2>`;

                if (Array.isArray(data) && data.length > 0) {
                    data.reverse().forEach(item => {
                        const messageCard = document.createElement('div');
                        messageCard.className = 'message-card';

                        const date = new Date(item.tarih).toLocaleDateString('tr-TR', {
                            year: 'numeric', month: 'long', day: 'numeric'
                        });

                        const header = document.createElement('div');
                        header.className = 'message-header';

                        const authorEl = document.createElement('strong');
                        authorEl.textContent = item.isim || '';

                        const dateEl = document.createElement('span');
                        dateEl.textContent = date;

                        header.appendChild(authorEl);
                        header.appendChild(dateEl);

                        const bodyEl = document.createElement('p');
                        bodyEl.textContent = item.mesaj || '';

                        messageCard.appendChild(header);
                        messageCard.appendChild(bodyEl);
                        messagesContainer.appendChild(messageCard);
                    });
                } else {
                    messagesContainer.innerHTML += '<p style="color: var(--medium-gray);">Henüz hiç mesaj bırakılmamış. İlk mesajı siz bırakın!</p>';
                }
            })
            .catch(error => {
                console.error('Hata:', error);
                messagesContainer.innerHTML = `<h2 style="color: var(--navy); margin-bottom: 30px;">Paylaşılan Mesajlar</h2>
                                               <p style="color: red;">Mesajlar şu an yüklenemiyor.</p>`;
            });
    };

    visitorForm.addEventListener('submit', e => {
        e.preventDefault();
        formStatus.style.display = 'block';
        formStatus.innerText = 'Gönderiliyor...';

        // Veriyi Apps Script'in anlayacağı formata çeviriyoruz
        const formData = new URLSearchParams(new FormData(visitorForm));

        fetch(scriptURL, { 
            method: 'POST', 
            body: formData,
            headers: { "Content-Type": "application/x-www-form-urlencoded" }
        })
        .then(() => {
            formStatus.innerText = 'Mesajınız başarıyla iletildi, teşekkürler!';
            visitorForm.reset();
            setTimeout(() => {
                formStatus.style.display = 'none';
                loadMessages();
            }, 3000);
        })
        .catch(error => {
            formStatus.innerText = 'Bir hata oluştu.';
            console.error('Hata!', error);
        });
    });

    loadMessages();
});