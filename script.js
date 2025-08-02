// Variáveis globais para armazenar taxas
let taxasAtuais = {
  htgToBrl: 0.045, // Taxa padrão caso a API falhe
  brlToHtg: 22.22,
  dataAtualizacao: null
};

// Função para obter taxas de câmbio em tempo real
async function obterTaxasCambio() {
  try {
    // Usando ExchangeRate-API (gratuita, 1500 requests/mês)
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/BRL');
    const dados = await response.json();
    
    if (dados && dados.rates && dados.rates.HTG) {
      taxasAtuais.brlToHtg = dados.rates.HTG;
      taxasAtuais.htgToBrl = 1 / dados.rates.HTG;
      taxasAtuais.dataAtualizacao = new Date().toLocaleString('pt-BR');
      
      // Atualiza a informação na tela
      atualizarInfoTaxas();
      return true;
    }
    return false;
  } catch (error) {
    console.error('Erro ao obter taxas de câmbio:', error);
    return false;
  }
}

// Função para atualizar as informações das taxas na tela
function atualizarInfoTaxas() {
  const rateInfo = document.querySelector('.rate-info span');
  const updateInfo = document.querySelector('.update-info span');
  
  if (rateInfo && updateInfo) {
    rateInfo.textContent = `Taxa atual: 1 HTG = R$ ${taxasAtuais.htgToBrl.toFixed(4)}`;
    updateInfo.textContent = taxasAtuais.dataAtualizacao 
      ? `Atualizado em: ${taxasAtuais.dataAtualizacao}`
      : 'Usando taxas de exemplo';
  }
}

async function converter() {
  const valor = parseFloat(document.getElementById("valor").value);
  const tipo = document.getElementById("moeda").value;
  const resultado = document.getElementById("resultado");
  const resultContainer = resultado.parentElement;

  // Animação de loading
  resultado.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Buscando cotação atual...';
  
  if (isNaN(valor) || valor <= 0) {
    setTimeout(() => {
      resultado.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Por favor, insira um valor válido maior que zero.';
      resultContainer.style.background = 'linear-gradient(135deg, #fed7d7 0%, #feb2b2 100%)';
      resultContainer.style.borderColor = '#fc8181';
    }, 500);
    return;
  }

  // Tenta obter taxas atualizadas
  const taxasAtualizadas = await obterTaxasCambio();
  
  setTimeout(() => {
    let convertido;
    let simboloOrigem, simboloDestino;

    if (tipo === "htgToBrl") {
      convertido = valor * taxasAtuais.htgToBrl;
      simboloOrigem = "HTG";
      simboloDestino = "R$";
      resultado.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 8px;">
          <div style="font-size: 1.4rem; font-weight: 700; color: #2d3748;">
            ${simboloDestino} ${convertido.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
          </div>
          <div style="font-size: 0.9rem; color: #718096;">
            ${valor.toLocaleString('pt-BR')} ${simboloOrigem} = R$ ${convertido.toFixed(2)}
          </div>
          <div style="font-size: 0.8rem; color: #a0aec0;">
            Taxa: 1 HTG = R$ ${taxasAtuais.htgToBrl.toFixed(4)}
          </div>
        </div>
      `;
    } else {
      convertido = valor * taxasAtuais.brlToHtg;
      simboloOrigem = "R$";
      simboloDestino = "HTG";
      resultado.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 8px;">
          <div style="font-size: 1.4rem; font-weight: 700; color: #2d3748;">
            ${convertido.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2})} ${simboloDestino}
          </div>
          <div style="font-size: 0.9rem; color: #718096;">
            ${simboloOrigem} ${valor.toLocaleString('pt-BR')} = ${convertido.toFixed(2)} HTG
          </div>
          <div style="font-size: 0.8rem; color: #a0aec0;">
            Taxa: 1 BRL = ${taxasAtuais.brlToHtg.toFixed(2)} HTG
          </div>
        </div>
      `;
    }

    // Estilo baseado no sucesso da atualização
    if (taxasAtualizadas) {
      resultContainer.style.background = 'linear-gradient(135deg, #c6f6d5 0%, #9ae6b4 100%)';
      resultContainer.style.borderColor = '#68d391';
    } else {
      resultContainer.style.background = 'linear-gradient(135deg, #fef5e7 0%, #fbd38d 100%)';
      resultContainer.style.borderColor = '#f6ad55';
    }
    
    resultContainer.classList.add('result-success');
    
    // Remove a classe de animação após a animação
    setTimeout(() => {
      resultContainer.classList.remove('result-success');
    }, 600);

  }, 1000);
}

// Função para formatar input enquanto digita
function formatarInput() {
  const input = document.getElementById("valor");
  let valor = input.value.replace(/[^\d.,]/g, '');
  
  // Substitui vírgula por ponto para cálculos
  valor = valor.replace(',', '.');
  
  input.value = valor;
}

// Função para resetar o estilo do resultado
function resetarResultado() {
  const resultado = document.getElementById("resultado");
  const resultContainer = resultado.parentElement;
  
  if (resultado.innerHTML !== "Insira um valor para converter") {
    resultado.innerHTML = "Insira um valor para converter";
    resultContainer.style.background = 'linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%)';
    resultContainer.style.borderColor = '#e2e8f0';
  }
}

// Event listeners
document.getElementById("converter").addEventListener("click", converter);

document.getElementById("valor").addEventListener("keypress", function(event) {
  if (event.key === "Enter") {
    converter();
  }
});

document.getElementById("valor").addEventListener("input", function() {
  formatarInput();
  if (this.value === "") {
    resetarResultado();
  }
});

document.getElementById("moeda").addEventListener("change", function() {
  const valor = document.getElementById("valor").value;
  if (valor && !isNaN(parseFloat(valor))) {
    converter();
  }
});

// Adiciona animação de foco nos inputs
document.querySelectorAll('input, select').forEach(element => {
  element.addEventListener('focus', function() {
    this.style.transform = 'translateY(-2px)';
  });
  
  element.addEventListener('blur', function() {
    this.style.transform = 'translateY(0)';
  });
});

// Função para atualizar taxas manualmente
function atualizarTaxasManualmente() {
  const updateBtn = document.querySelector('.update-btn');
  if (updateBtn) {
    updateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    updateBtn.disabled = true;
  }
  
  obterTaxasCambio().then(sucesso => {
    if (updateBtn) {
      updateBtn.innerHTML = '<i class="fas fa-sync-alt"></i>';
      updateBtn.disabled = false;
    }
    
    if (sucesso) {
      // Mostra feedback de sucesso
      const feedback = document.createElement('div');
      feedback.className = 'update-feedback success';
      feedback.innerHTML = '<i class="fas fa-check"></i> Taxas atualizadas!';
      document.body.appendChild(feedback);
      
      setTimeout(() => {
        feedback.remove();
      }, 3000);
    }
  });
}

// Animação inicial e obtenção de taxas
window.addEventListener('load', async function() {
  const container = document.querySelector('.container');
  container.style.animation = 'slideUp 0.8s ease-out';
  
  // Obtém taxas iniciais
  await obterTaxasCambio();
  
  // Atualiza taxas a cada 10 minutos
  setInterval(obterTaxasCambio, 10 * 60 * 1000);
}); 