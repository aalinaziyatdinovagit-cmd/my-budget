'use client'
import { supabase } from '@/lib/supabase';
import { getCalculatedBudget } from '@/lib/budget-logic';
import { useState, useEffect, useCallback } from 'react';

interface Transaction {
  id: number;
  amount: number;
  date: string;
  description: string | null;
  flow_type: string;
}

interface Rule {
  id: number;
  title: string;
  content: string;
}

interface PlannedExpense {
  id: number;
  title: string;
  amount: number;
  date: string;
}


export default function Home() {
  // 1. ВСЕ СОСТОЯНИЯ (STATES)
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRentModalOpen, setIsRentModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [flowType, setFlowType] = useState('expense_daily');
  const [newRentTarget, setNewRentTarget] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);

  const [rules, setRules] = useState<Rule[]>([]);
const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
const [ruleTitle, setRuleTitle] = useState('');
const [ruleContent, setRuleContent] = useState('');
const [editingRuleId, setEditingRuleId] = useState<number | null>(null);

const [plannedExpenses, setPlannedExpenses] = useState<PlannedExpense[]>([]);
const [isPlannedModalOpen, setIsPlannedModalOpen] = useState(false);
const [pTitle, setPTitle] = useState('');
const [pAmount, setPAmount] = useState('');
const [pDate, setPDate] = useState('');

  const [budget, setBudget] = useState({ 
    dailyLimit: 0, 
    daysLeft: 0,
    totalAvailable: 0, 
    savings: 0, 
    rentProgress: 0,
    rentTarget: 0,
    rentPercent: 0,
    debts: 0 
  });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
const dailyIncome = transactions
  .filter(t => t.flow_type.startsWith('income') || t.flow_type === 'debt_borrow')
  .reduce((acc, t) => acc + t.amount, 0);


  const refreshPlanned = useCallback(async () => {
  const { data } = await supabase
    .from('planned_expenses')
    .select('*')
    .order('date', { ascending: true });
  setPlannedExpenses(data || []);
}, []);
// Считаем расход за день (все остальные типы: траты, копилка, аренда, возврат долга)
const dailyExpense = transactions
  .filter(t => !t.flow_type.startsWith('income') && t.flow_type !== 'debt_borrow')
  .reduce((acc, t) => acc + t.amount, 0);
  const openModal = (type: 'expense' | 'income') => {
    setModalType(type);
    setEditingId(null);
    setAmount('');
    setDescription('');
    setFlowType(type === 'expense' ? 'expense_daily' : 'income_main');
    setIsModalOpen(true);
  };

    const updateRentTarget = async () => {
    const val = parseFloat(newRentTarget);
    if (isNaN(val)) {
      alert("Введите корректное число");
      return;
    }
    const { data: profile } = await supabase.from('profiles').select('id').single();
    if (profile) {
      const { error } = await supabase.from('profiles').update({ rent_target_amount: val }).eq('id', profile.id);
      if (error) alert("Ошибка: " + error.message);
      else { setIsRentModalOpen(false); refreshData(); }
    } else {
      const { error } = await supabase.from('profiles').insert([{ rent_target_amount: val, main_income_day_1: 10, main_income_day_2: 25 }]);
      if (error) alert("Ошибка: " + error.message);
      else { setIsRentModalOpen(false); refreshData(); }
    }
  };


  // 2. ВСЕ ФУНКЦИИ ЗАГРУЗКИ (CALLBACKS)
  const refreshData = useCallback(async () => {
    const data = await getCalculatedBudget(currentDate);
    setBudget(data);

    const { data: list } = await supabase
      .from('transactions')
      .select('*')
      .eq('date', currentDate.toLocaleDateString('en-CA'))
      .order('id', { ascending: false });

    setTransactions(list || []);
  }, [currentDate]);

const refreshRules = useCallback(async () => {
  const { data } = await supabase.from('app_rules').select('*').order('id', { ascending: true });
  setRules(data || []);
}, []);

useEffect(() => {
  // Создаем внутреннюю асинхронную функцию для загрузки данных
  const loadDashboardData = async () => {
    try {
      // Выполняем все запросы. 
      // Использование await здесь подсказывает линтеру, что это асинхронные операции.
      await refreshData();
      await refreshRules();
      await refreshPlanned();
    } catch (error) {
      console.error("Ошибка при инициализации данных:", error);
    }
  };

  loadDashboardData();
}, [refreshData, refreshRules, refreshPlanned]);

const handleSaveRule = async () => {
  if (!ruleTitle) return;
  const payload = { title: ruleTitle, content: ruleContent };

  let error;
  if (editingRuleId) {
    // Редактирование
    const { error: err } = await supabase.from('app_rules').update(payload).eq('id', editingRuleId);
    error = err;
  } else {
    // Добавление
    const { error: err } = await supabase.from('app_rules').insert([payload]);
    error = err;
  }

  if (error) {
    alert("Ошибка базы: " + error.message);
  } else {
    setIsRuleModalOpen(false); // Закрываем окно
    setEditingRuleId(null);
    setRuleTitle(''); 
    setRuleContent('');
    refreshRules(); // ОБЯЗАТЕЛЬНО обновляем список на экране
  }
};


const deleteRule = async (id: number) => {
  if (confirm('Удалить правило?')) {
    await supabase.from('app_rules').delete().eq('id', id);
    refreshRules();
  }
};

const handleSavePlanned = async () => {
  // 1. Валидация: проверяем, что все поля заполнены
  if (!pTitle || !pAmount || !pDate) {
    alert("Заполните все поля!");
    return;
  }

  // 2. Отправка данных в таблицу 'planned_expenses'
  const { error } = await supabase
    .from('planned_expenses')
    .insert([
      {
        title: pTitle,
        amount: parseFloat(pAmount), // преобразуем строку в число
        date: pDate,                 // формат 'YYYY-MM-DD' из input type="date"
      }
    ]);

  if (error) {
    console.error("Ошибка сохранения:", error.message);
    alert("Ошибка: " + error.message);
  } else {
    // 3. Если успешно: закрываем модалку и очищаем поля
    setIsPlannedModalOpen(false);
    setPTitle('');
    setPAmount('');
    setPDate('');
    
    // 4. Обновляем список на экране
    refreshPlanned(); 
  }
};

const deletePlanned = async (id: number) => {
  await supabase.from('planned_expenses').delete().eq('id', id);
  refreshPlanned();
};

  // Сохранение транзакции
const handleSave = async () => {
  if (!amount) return;
  const numAmount = parseFloat(amount);

  // Важно: убираем лишние проверки, которые могут перезаписать flowType
  const  finalFlowType = flowType; 

  // Проверка на возврат долга (чтобы не отдать больше, чем должен)
  if (finalFlowType === 'debt_return') {
    if (numAmount > budget.debts) {
      alert(`Ошибка! Ваш долг ${budget.debts} ₽, вы не можете вернуть ${numAmount} ₽.`);
      return;
    }
  }

  if (finalFlowType === 'rent_spend') {
    // Если сумма снятия больше, чем накоплено на аренду (rentProgress)
    if (numAmount > budget.rentProgress) {
      alert(`Недостаточно средств на аренде! Накоплено: ${budget.rentProgress} ₽, а вы пытаетесь снять: ${numAmount} ₽.`);
      return; // Прерываем выполнение, в базу ничего не улетит
    }
  }

  const payload = { 
    amount: numAmount, 
    description, 
    flow_type: finalFlowType, // Передаем тот тип, который выбрали в <select>
    date: currentDate.toLocaleDateString('en-CA') 
  };

  if (editingId) {
    await supabase.from('transactions').update(payload).eq('id', editingId);
  } else {
    const { error } = await supabase.from('transactions').insert([payload]);
    if (error) console.error("Ошибка вставки:", error); // Посмотрим в консоль, если что-то не так
  }

  setAmount(''); 
  setDescription(''); 
  setIsModalOpen(false);
  refreshData(); // Обновляем цифры на экране
};



  // Удаление транзакции
  const handleDelete = async () => {
    if (!editingId) return;
    if (confirm('Удалить эту запись?')) {
      await supabase.from('transactions').delete().eq('id', editingId);
      setIsModalOpen(false);
      setEditingId(null);
      refreshData();
    }
  };

  // Начало редактирования
  const startEdit = (t: Transaction) => {
    setEditingId(t.id);
    setAmount(t.amount.toString());
    setDescription(t.description || '');
    setFlowType(t.flow_type);
    setModalType(t.flow_type.startsWith('income') ? 'income' : 'expense');
    setIsModalOpen(true);
  };

  return (
    <main className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-10">
      
      {/* 1. ШАПКА: Календарь */}
      <div className="bg-white px-6 pt-12 pb-8 rounded-b-[3rem] shadow-sm mb-6 text-center">
        <div className="flex justify-between items-center mb-8">
          <button onClick={() => { const d = new Date(currentDate); d.setDate(d.getDate()-1); setCurrentDate(d); }} className="w-10 h-10 flex items-center justify-center bg-slate-50 rounded-full text-xl">‹</button>
          <div className="text-center">
            <h1 className="text-lg font-black capitalize">{currentDate.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'short' })}</h1>
                      {/* КНОПКА "СЕГОДНЯ" — показываем только если выбран не сегодняшний день */}
      {currentDate.toDateString() !== new Date().toDateString() && (
        <button 
          onClick={() => setCurrentDate(new Date())}
          className="mt-1 text-[10px] font-black uppercase tracking-widest text-indigo-500 bg-indigo-50 px-3 py-1 rounded-full animate-in fade-in zoom-in duration-300"
        >
          Перейти на сегодня
        </button>
      )}
          </div>

          <button onClick={() => { const d = new Date(currentDate); d.setDate(d.getDate()+1); setCurrentDate(d); }} className="w-10 h-10 flex items-center justify-center bg-slate-50 rounded-full text-xl">›</button>
        </div>

        <div className={`p-8 rounded-[2.5rem] text-white shadow-2xl transition-all duration-500 ${
          budget.dailyLimit < 0 ? 'bg-rose-500 shadow-rose-200' : 'bg-indigo-600 shadow-indigo-200'
        }`}>
          <p className="text-white/70 text-xs font-bold uppercase tracking-wider mb-2">Бюджет на день</p>
          <div className="text-6xl font-black">{budget.dailyLimit} <span className="text-2xl opacity-50">₽</span></div>
        </div>
      </div>


      <div className="max-w-md mx-auto px-6 space-y-6">
        
        {/* 2. СТАТИСТИКА: Кошелек, Копилка, Аренда */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
            <div>
              <p className="text-[9px] uppercase font-black text-slate-400 mb-1 leading-none">Всего</p>
              <p className="text-sm font-bold text-slate-700 leading-tight">
                {budget.totalAvailable + budget.savings + budget.rentProgress} ₽
              </p>
            </div>
            <div className="mt-2 pt-2 border-t border-slate-50 space-y-1">
              <div className="flex justify-between items-center text-[7px] font-bold text-slate-400 uppercase">
                <span>Кошелек:</span>
                <span className="text-slate-600">{budget.totalAvailable} ₽</span>
              </div>
              <div className="flex justify-between items-center text-[7px] font-bold text-slate-400 uppercase">
                <span>Дней:</span>
                <span className="text-indigo-500">{budget.daysLeft} дн.</span>
              </div>
            </div>
          </div>

  <div className="bg-rose-50 p-4 rounded-3xl border border-rose-100 shadow-sm">
    <p className="text-[9px] uppercase font-black text-rose-500 mb-1">Нужно вернуть</p>
    <p className="text-sm font-bold text-rose-700">{budget.debts} ₽</p>
  </div>

          <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 text-center flex flex-col justify-center">
            <p className="text-[9px] uppercase font-black text-emerald-500 mb-1 leading-none">Копилка</p>
            <p className="text-sm font-bold text-emerald-700">{budget.savings} ₽</p>
          </div>

          <div 
            onClick={() => { setNewRentTarget(budget.rentTarget.toString()); setIsRentModalOpen(true); }}
            className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between cursor-pointer active:scale-95 transition-all"
          >
            <div>
              <p className="text-[9px] uppercase font-black text-orange-500 mb-1 leading-none text-center italic underline">Аренда</p>
              <p className="text-sm font-bold text-center leading-tight">
                {budget.rentProgress} <span className="text-[10px] text-slate-400">/</span> {budget.rentTarget}
              </p>
            </div>
            <div className="mt-2 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-orange-400 transition-all duration-500" style={{ width: `${budget.rentPercent}%` }}></div>
            </div>
          </div>
        </div>

        {/* 3. КНОПКИ ДЕЙСТВИЯ */}
        <div className="flex gap-4">
          <button onClick={() => openModal('income')} className="flex-1 bg-emerald-500 text-white p-5 rounded-[2rem] font-bold shadow-lg shadow-emerald-100">+ Доход</button>
          <button onClick={() => openModal('expense')} className="flex-1 bg-slate-900 text-white p-5 rounded-[2rem] font-bold shadow-lg shadow-slate-200">- Расход</button>
        </div>

<div className="max-w-md mx-auto px-6 mb-4">
  <div className="bg-white p-5 rounded-[2.5rem] shadow-sm border border-slate-100 flex justify-around items-center">
    
    {/* Доход за день */}
    <div className="text-center">
      <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1">Заработано</p>
      <p className="text-lg font-black text-emerald-600">+{dailyIncome} <span className="text-xs">₽</span></p>
    </div>

    {/* Разделитель */}
    <div className="w-px h-8 bg-slate-100"></div>

    {/* Расход за день */}
    <div className="text-center">
      <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest mb-1">Потрачено</p>
      <p className="text-lg font-black text-slate-800">-{dailyExpense} <span className="text-xs">₽</span></p>
    </div>

  </div>
</div>
        {/* 4. ИСТОРИЯ ЗА ДЕНЬ */}
        <div className="space-y-3 pb-10">
          <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest px-2">История за день</h3>
          {transactions.map((t) => (
  <div 
    key={t.id} 
    onClick={() => startEdit(t)} 
    className="bg-white p-4 rounded-3xl shadow-sm flex justify-between items-center active:scale-95 transition-transform cursor-pointer border border-transparent hover:border-slate-200"
  >
    <div className="flex flex-col gap-1">
      {/* 1. Верхняя строка: Твой комментарий (описание) */}
      <p className="font-bold text-slate-800 leading-tight">
        {t.description || 'Без описания'}
      </p>
      
      {/* 2. Нижняя строка: Тип кнопки и системная категория */}
      <div className="flex items-center gap-2">
        <span className="text-[9px] px-2 py-0.5 bg-slate-100 rounded-full font-black text-slate-500 uppercase tracking-tighter">
          {t.flow_type.startsWith('income') ? '📥 Доход' : '📤 Расход'}
        </span>
        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
  {/* Старые категории */}
  {t.flow_type === 'expense_daily' && 'Обычная трата'}
  {t.flow_type === 'savings_add' && 'В копилку'}
  {t.flow_type === 'rent_add' && 'На квартиру'}
  {t.flow_type === 'savings_spend' && 'Из копилки'}
  {t.flow_type === 'income_main' && 'Зарплата'}
  {t.flow_type === 'income_extra' && 'Доп. доход'}

  {/* ДОБАВЬТЕ ЭТИ ТРИ СТРОКИ: */}
  {t.flow_type === 'debt_borrow' && '🔴 Взял в долг'}
  {t.flow_type === 'debt_return' && '🟢 Отдал долг'}
  {t.flow_type === 'rent_spend' && '💸 Снято с аренды'}
</span>
      </div>
    </div>

    {/* Сумма справа */}
    <div className={`text-lg font-black ${t.flow_type.startsWith('income') ? 'text-emerald-500' : 'text-slate-900'}`}>
      {t.flow_type.startsWith('income') ? '+' : '-'} {t.amount} ₽
    </div>

  </div>
  
))}
          {transactions.length === 0 && <p className="text-center text-slate-300 italic py-4 text-sm">Никаких операций сегодня</p>}
        </div>
      </div>

      {/* МОДАЛКА АРЕНДЫ */}
      {isRentModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-xs rounded-[2.5rem] p-8 shadow-2xl">
            <h2 className="text-lg font-black mb-2 text-center">Стоимость аренды</h2>
            <input 
              type="number" autoFocus value={newRentTarget} 
              onChange={(e) => setNewRentTarget(e.target.value)}
              className="w-full text-3xl font-black text-center outline-none mb-8 border-b-2 focus:border-orange-400" 
            />
            <div className="flex gap-2">
              <button onClick={() => setIsRentModalOpen(false)} className="flex-1 py-4 bg-slate-100 rounded-2xl font-bold">Отмена</button>
              <button onClick={updateRentTarget} className="flex-1 py-4 bg-orange-500 text-white rounded-2xl font-bold shadow-lg shadow-orange-100">ОК</button>
            </div>
          </div>
        </div>
      )}

      {/* ОСНОВНАЯ МОДАЛКА ТРАТ */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-end justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[3rem] p-8 shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black">{editingId ? 'Изменить' : (modalType === 'expense' ? 'Расход' : 'Доход')}</h2>
              <button onClick={() => { setIsModalOpen(false); setEditingId(null); }} className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center font-bold">×</button>
            </div>
            <div className="space-y-6">
              <input type="number" autoFocus placeholder="0" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full text-5xl font-black outline-none border-b-2 border-slate-50 pb-4 focus:border-indigo-500" />
              <select 
  value={flowType} 
  onChange={(e) => setFlowType(e.target.value)} 
  className="w-full p-4 bg-slate-100 rounded-2xl font-bold outline-none"
>
  {modalType === 'expense' ? (
    <>
      <option value="expense_daily">💳 Обычная трата</option>
      <option value="rent_add">🏠 На квартиру (отложить)</option>
      <option value="rent_spend">💸 Снять с аренды (в кошелек)</option>
      
      <option value="debt_borrow">🔴 Взял в долг</option>
      <option value="debt_return">🟢 Отдал долг</option>
      <option value="savings_add">📥 В копилку</option>
    </>
  ) : (
    <>
    <option value="income_main">💰 Зарплата/аванс</option>
    <option value="income_extra">💸 Доп. доход</option>
    </>
  )}
</select>

              <input type="text" placeholder="Описание..." value={description} onChange={(e) => setDescription(e.target.value)} className="w-full py-2 border-b border-slate-100 outline-none" />
              <div className="space-y-2">
                <button onClick={handleSave} className={`w-full py-5 rounded-[2rem] font-bold text-lg text-white shadow-xl ${modalType === 'expense' ? 'bg-slate-900 shadow-slate-200' : 'bg-emerald-500 shadow-emerald-200'}`}>
                  {editingId ? 'Сохранить изменения' : 'Готово'}
                </button>
                {editingId && (
                  <button onClick={handleDelete} className="w-full py-3 text-rose-500 font-bold text-sm uppercase tracking-widest hover:bg-rose-50 rounded-xl transition-colors">
                    Удалить запись
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

{/* --- 6. ПРЕДСТОЯЩИЕ ТРАТЫ (Горизонтальный список) --- */}
<div className="space-y-4 mt-8 px-2">
  <div className="flex justify-between items-center px-4">
    <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest">Предстоящие траты</h3>
    <button 
      onClick={() => setIsPlannedModalOpen(true)}
      className="bg-indigo-600 text-white text-[10px] font-black uppercase px-3 py-1.5 rounded-full shadow-lg shadow-indigo-100 active:scale-95 transition-all"
    >
      + Напомнить
    </button>
  </div>

  <div className="flex gap-3 overflow-x-auto pb-4 px-2 no-scrollbar">
    {plannedExpenses.map((exp) => (
      <div key={exp.id} className="min-w-[150px] bg-white p-5 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col justify-between relative group">
        <button 
          onClick={() => deletePlanned(exp.id)} 
          className="absolute top-4 right-5 text-slate-300 hover:text-rose-500 transition-colors text-xs"
        >
          ✕
        </button>
        <div>
          <p className="text-[10px] font-black text-indigo-500 mb-1">
            {new Date(exp.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
          </p>
          <h4 className="font-bold text-slate-800 text-xs leading-tight mb-3 truncate pr-4">{exp.title}</h4>
        </div>
        <p className="font-black text-slate-900 text-sm tracking-tight">{exp.amount} ₽</p>
      </div>
    ))}
    
    {plannedExpenses.length === 0 && (
      <div className="w-full bg-slate-100/50 border-2 border-dashed border-slate-200 rounded-[2.5rem] p-6 text-center">
        <p className="text-slate-400 text-[10px] font-bold uppercase italic">Нет планов на будущее</p>
      </div>
    )}
  </div>
</div>


      {/* МОДАЛКА ПРАВИЛ */}
      {isRuleModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6 text-slate-900">
          <div className="bg-white w-full max-w-sm rounded-[3rem] p-8 shadow-2xl">
            <h2 className="text-xl font-black mb-6 text-center">{editingRuleId ? 'Изменить правило' : 'Новое правило'}</h2>
            <div className="space-y-4">
              <input placeholder="Название" value={ruleTitle || ''} onChange={(e) => setRuleTitle(e.target.value)} className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-500 transition-all" />
              <textarea placeholder="Суть правила..." rows={3} value={ruleContent} onChange={(e) => setRuleContent(e.target.value)} className="w-full p-4 bg-slate-50 rounded-2xl outline-none text-xs border-2 border-transparent focus:border-indigo-500 transition-all" />
              <div className="flex gap-2 pt-4">
                <button onClick={() => setIsRuleModalOpen(false)} className="flex-1 py-4 bg-slate-100 rounded-2xl font-bold text-slate-500">Отмена</button>
                <button onClick={handleSaveRule} className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg">Готово</button>
              </div>
            </div>
          </div>
        </div>
      )}
        {/* --- 5. СПИСОК ПРАВИЛ --- */}
        <div className="space-y-4 mt-12 pb-20 border-t border-slate-200 pt-8 px-2">
          <div className="flex justify-between items-center px-4">
            <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest">Мои правила</h3>
            <button 
              onClick={() => { 
                setEditingRuleId(null); 
                setRuleTitle(''); 
                setRuleContent(''); 
                setIsRuleModalOpen(true); 
              }}
              className="bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase px-3 py-1.5 rounded-full"
            >
              + Добавить
            </button>
          </div>

          <div className="space-y-3">
            {rules.map((rule) => (
              <div key={rule.id} className="bg-white p-5 rounded-[2.5rem] shadow-sm border border-slate-100 relative group transition-all hover:border-indigo-100">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-bold text-slate-800 text-sm">{rule.title}</h4>
                  <div className="flex gap-3 opacity-30 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => { 
                        setEditingRuleId(rule.id); 
                        setRuleTitle(rule.title); 
                        setRuleContent(rule.content); 
                        setIsRuleModalOpen(true); 
                      }} 
                      className="text-xs"
                    >✏️</button>
                    <button 
                      onClick={() => deleteRule(rule.id)} 
                      className="text-xs"
                    >🗑️</button>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed italic">{rule.content}</p>
              </div>
            ))}
            {rules.length === 0 && (
              <p className="text-center text-slate-300 text-xs italic py-4">Правил пока нет. Добавьте первое!</p>
            )}
          </div>
        </div>

            {isPlannedModalOpen && (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
    <div className="bg-white rounded-[2.5rem] p-6 w-full max-w-xs shadow-2xl">
      <h3 className="font-black text-slate-800 uppercase text-xs mb-6 text-center tracking-widest">Новое напоминание</h3>
      
      <div className="space-y-3">
        <input 
          type="text" 
          placeholder="На что тратим?" 
          className="w-full p-4 bg-slate-50 border-none rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500"
          value={pTitle}
          onChange={(e) => setPTitle(e.target.value)}
        />
        <input 
          type="number" 
          placeholder="Сумма ₽" 
          className="w-full p-4 bg-slate-50 border-none rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500"
          value={pAmount}
          onChange={(e) => setPAmount(e.target.value)}
        />
        <input 
          type="date" 
          className="w-full p-4 bg-slate-50 border-none rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500 text-slate-400"
          value={pDate}
          onChange={(e) => setPDate(e.target.value)}
        />
      </div>

      <div className="flex gap-2 mt-6">
        <button 
          onClick={() => setIsPlannedModalOpen(false)}
          className="flex-1 py-3 text-slate-400 font-black uppercase text-[10px]"
        >
          Отмена
        </button>
        {/* ВОТ ЗДЕСЬ МЫ ИСПОЛЬЗУЕМ ВАШУ ФУНКЦИЮ */}
        <button 
          onClick={handleSavePlanned}
          className="flex-1 py-3 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] shadow-lg shadow-indigo-100"
        >
          Сохранить
        </button>
      </div>
    </div>
  </div>
)}

    </main>
  );
}
