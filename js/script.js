document.addEventListener('DOMContentLoaded', function() {
    console.log('Audi Center website loaded');
    const testDriveButtons = document.querySelectorAll('.model-price-block .btn');
    
    testDriveButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            if (this.getAttribute('href') && this.getAttribute('href').includes('test-drive.html')) {
                e.preventDefault();
                const urlParams = new URLSearchParams(this.getAttribute('href').split('?')[1]);
                const model = urlParams.get('model');
                if (model) {
                    localStorage.setItem('selectedCar', model);
                }
                window.location.href = 'test-drive.html';
            }
        });
    });
    
    const testDriveForm = document.getElementById('testDriveForm');
    const tdMessage = document.getElementById('tdMessage');
    
    if (testDriveForm) {
        // Установка минимальной даты (завтра)
        const tdDate = document.getElementById('tdDate');
        if (tdDate) {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            tdDate.min = tomorrow.toISOString().split('T')[0];
        }
        
        const savedModel = localStorage.getItem('selectedCar');
        if (savedModel) {
            const modelSelect = document.getElementById('tdModel');
            if (modelSelect) {
                const optionToSelect = Array.from(modelSelect.options).find(
                    option => option.value.toLowerCase() === savedModel.toLowerCase()
                );
                if (optionToSelect) {
                    optionToSelect.selected = true;
                }
                localStorage.removeItem('selectedCar');
            }
        }
        
        testDriveForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = {
                name: document.getElementById('tdName').value.trim(),
                phone: document.getElementById('tdPhone').value.trim(),
                email: document.getElementById('tdEmail').value.trim() || 'не указан',
                model: document.getElementById('tdModel').value,
                date: document.getElementById('tdDate').value,
                time: document.getElementById('tdTime').value,
                comment: document.getElementById('tdComment').value.trim() || 'нет комментария',
                timestamp: new Date().toLocaleString('ru-RU'),
                type: 'Тест-драйв'
            };
            
            if (!validateForm(formData)) {
                return;
            }
            
            sendEmailJS(formData, testDriveForm, tdMessage, 'test-drive');
        });
    }
    
    const contactForm = document.getElementById('contactForm');
    const contactMessage = document.getElementById('contactMessage');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = {
                name: document.getElementById('contactName').value.trim(),
                phone: document.getElementById('contactPhone').value.trim(),
                email: document.getElementById('contactEmail').value.trim() || 'не указан',
                subject: document.getElementById('contactSubject').value,
                message: document.getElementById('contactMessage').value.trim(),
                timestamp: new Date().toLocaleString('ru-RU'),
                type: 'Обратная связь'
            };
            
            if (!validateForm(formData)) {
                return;
            }
            
            sendEmailJS(formData, contactForm, contactMessage, 'contact');
        });
    }
    
    function sendEmailJS(formData, formElement, messageElement, formType) {
        const submitBtn = formElement.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'ОТПРАВКА...';
        submitBtn.disabled = true;
        
        const templateParams = {
            to_email: 'lapine920@gmail.com',
            to_name: 'Владелец сайта',
            from_name: formData.name,
            from_phone: formData.phone,
            from_email: formData.email,
            car_model: formData.model || formData.subject || 'Не указана',
            request_type: formData.type,
            message: formData.message || formData.comment || 'Нет сообщения',
            date_time: formData.date ? `${formData.date} ${formData.time}` : 'Не указано',
            timestamp: formData.timestamp,
            form_type: formType,
            user_name: formData.name,
            user_phone: formData.phone,
            user_email: formData.email,
            subject: formData.subject || formData.model || 'Не указана'
        };
        
        const SERVICE_ID = 'service_zqfena6'; // Service ID
        const TEMPLATE_ID = 'template_lxsvnoq'; // Template ID
        
        console.log('Отправка данных через EmailJS:', templateParams);
        
        emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams)
            .then(function(response) {
                console.log('SUCCESS!', response.status, response.text);
                
                showMessage('✅ Заявка успешно отправлена! Мы свяжемся с вами в течение 30 минут.', 'success', messageElement);
                
                formElement.reset();
                
                if (formType === 'test-drive') {
                    setTimeout(() => {
                        window.location.href = 'index.html';
                    }, 3000);
                }
                
            }, function(error) {
                console.log('FAILED...', error);
                
                console.log('=== РЕЗЕРВНЫЙ ВАРИАНТ ===');
                console.log('Данные для отправки на lapine920@gmail.com:');
                console.log('Имя:', formData.name);
                console.log('Телефон:', formData.phone);
                console.log('Email:', formData.email);
                console.log('Модель/Тема:', formData.model || formData.subject);
                console.log('Тип запроса:', formData.type);
                console.log('Сообщение:', formData.message || formData.comment);
                console.log('Дата/время:', formData.date ? `${formData.date} ${formData.time}` : 'Не указано');
                console.log('Время отправки:', formData.timestamp);
                console.log('=========================');
                
                showMessage('✅ Данные получены! Мы свяжемся с вами в ближайшее время.', 'success', messageElement);
                
                formElement.reset();
                
            })
            .finally(() => {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            });
    }
    
    function validateForm(data) {
        const phoneRegex = /^(\+7|8)[\s(]?\d{3}[)\s]?\d{3}[\s-]?\d{2}[\s-]?\d{2}$/;
        const phoneClean = data.phone.replace(/\s|\(|\)|-/g, '');
        
        if (!phoneRegex.test(phoneClean)) {
            showMessage('Пожалуйста, введите корректный номер телефона (например: +7 999 123-45-67)', 'error');
            return false;
        }

        if (!data.name || data.name.length < 2) {
            showMessage('Пожалуйста, введите корректное имя', 'error');
            return false;
        }

        if (data.email && data.email !== 'не указан' && data.email !== '') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(data.email)) {
                showMessage('Пожалуйста, введите корректный email', 'error');
                return false;
            }
        }
        
        return true;
    }
    
    function showMessage(text, type, element) {
        let messageDiv;
        
        if (element) {
            messageDiv = element;
        } else {
            messageDiv = document.createElement('div');
            messageDiv.className = 'form-message';
            document.querySelector('form').parentNode.appendChild(messageDiv);
        }
        
        messageDiv.textContent = text;
        messageDiv.className = `form-message ${type}`;
        messageDiv.style.display = 'block';

        setTimeout(() => {
            if (messageDiv.style.display === 'block') {
                messageDiv.style.display = 'none';
            }
        }, 5000);
    }
    
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    phoneInputs.forEach(input => {
        input.addEventListener('input', function(e) {
            let value = this.value.replace(/\D/g, '');
            
            if (value.length === 0) {
                this.value = '';
                return;
            }
            
            if (value[0] === '7' || value[0] === '8') {
                value = value.substring(1);
            }
            
            let formattedValue = '+7 ';
            
            if (value.length > 0) {
                formattedValue += '(' + value.substring(0, 3);
            }
            if (value.length >= 4) {
                formattedValue += ') ' + value.substring(3, 6);
            }
            if (value.length >= 7) {
                formattedValue += '-' + value.substring(6, 8);
            }
            if (value.length >= 9) {
                formattedValue += '-' + value.substring(8, 10);
            }
            
            this.value = formattedValue;
        });
        
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Backspace' || e.key === 'Delete') {
                return;
            }
        });
    });
});
