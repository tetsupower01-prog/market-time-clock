'use strict';

/** 表示対象の都市定義 */
const CITIES = [
	{ id: 'tokyo', name: '東京', name_en: 'Tokyo', timeZone: 'Asia/Tokyo' },
	{ id: 'taipei', name: '台北', name_en: 'Taipei', timeZone: 'Asia/Taipei' },
	{ id: 'london', name: 'ロンドン', name_en: 'London', timeZone: 'Europe/London' },
	{ id: 'new_york', name: 'ニューヨーク', name_en: 'New York', timeZone: 'America/New_York' },
	{ id: 'sydney', name: 'シドニー', name_en: 'Sydney', timeZone: 'Australia/Sydney' },
];

const REFERENCE_TIME_ZONE = 'Asia/Tokyo';

/** 夏時間状態の表示ラベル */
const DST_LABELS = {
	dst: '夏時間中',
	standard: '標準時間中',
	no_dst: '夏時間なし',
};

/** 夏時間状態に対応するバッジCSSクラス */
const DST_BADGE_CLASS = {
	dst: 'badge--dst',
	standard: 'badge--standard',
	no_dst: 'badge--no-dst',
};

/** 指定タイムゾーンのUTCからのオフセット（分）を取得 */
function get_offset_minutes(time_zone, date) {
	const utc_date = new Date(date.toLocaleString('en-US', { timeZone: 'UTC' }));
	const tz_date = new Date(date.toLocaleString('en-US', { timeZone: time_zone }));
	return (tz_date - utc_date) / 60000;
}

/** 夏時間の有無と現在の状態を判定 */
function get_dst_status(time_zone, date) {
	const year = date.getFullYear();
	const jan_offset = get_offset_minutes(time_zone, new Date(year, 0, 15));
	const jul_offset = get_offset_minutes(time_zone, new Date(year, 6, 15));

	if (jan_offset === jul_offset) {
		return 'no_dst';
	}

	const standard_offset = Math.min(jan_offset, jul_offset);
	const current_offset = get_offset_minutes(time_zone, date);

	return current_offset > standard_offset ? 'dst' : 'standard';
}

/** 東京から見た時差を文字列で返す */
function format_offset_from_tokyo(target_offset, tokyo_offset) {
	const diff_hours = (target_offset - tokyo_offset) / 60;

	if (diff_hours === 0) {
		return '東京と同時刻';
	}

	const sign = diff_hours > 0 ? '+' : '';
	const abs_hours = Math.abs(diff_hours);
	const relation = diff_hours > 0 ? '進んでいます' : '遅れています';
	const formatted_diff = Number.isInteger(diff_hours)
		? diff_hours
		: diff_hours.toFixed(1);
	const formatted_abs = Number.isInteger(abs_hours)
		? abs_hours
		: abs_hours.toFixed(1);

	return `東京より ${sign}${formatted_diff}時間（${formatted_abs}時間${relation}）`;
}

/** 時刻・日付のフォーマッタを生成 */
function create_formatters(time_zone) {
	return {
		time: new Intl.DateTimeFormat('ja-JP', {
			timeZone: time_zone,
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit',
			hour12: false,
		}),
		date: new Intl.DateTimeFormat('ja-JP', {
			timeZone: time_zone,
			year: 'numeric',
			month: 'long',
			day: 'numeric',
			weekday: 'short',
		}),
	};
}

/** 都市カードの初期HTMLを生成 */
function create_city_card(city) {
	return `
		<li class="city-card" data-city="${city.id}">
			<div class="city-card__region">
				<span class="city-card__name">${city.name}</span>
				<span class="city-card__timezone">${city.name_en}</span>
				<span class="badge" data-role="dst"></span>
				<span class="city-card__offset"><strong data-role="offset"></strong></span>
			</div>
			<time class="city-card__date" data-role="date"></time>
			<time class="city-card__time" data-role="time"></time>
		</li>
	`;
}

/** 都市カードの表示内容を更新 */
function update_city_card(city, now, tokyo_offset) {
	const card = document.querySelector(`[data-city="${city.id}"]`);
	const formatters = create_formatters(city.timeZone);
	const dst_status = get_dst_status(city.timeZone, now);
	const city_offset = get_offset_minutes(city.timeZone, now);
	const datetime = now.toISOString();

	const dst_badge = card.querySelector('[data-role="dst"]');
	dst_badge.className = `badge ${DST_BADGE_CLASS[dst_status]}`;
	dst_badge.textContent = DST_LABELS[dst_status];

	const offset = card.querySelector('[data-role="offset"]');
	offset.textContent = city.id === 'tokyo'
		? '基準都市'
		: format_offset_from_tokyo(city_offset, tokyo_offset);

	const date = card.querySelector('[data-role="date"]');
	date.dateTime = datetime;
	date.textContent = formatters.date.format(now);

	const time = card.querySelector('[data-role="time"]');
	time.dateTime = datetime;
	time.textContent = formatters.time.format(now);
}

/** 時計表示を更新 */
function update_clock() {
	const now = new Date();
	const tokyo_offset = get_offset_minutes(REFERENCE_TIME_ZONE, now);
	const tokyo_reference = document.getElementById('tokyo-reference');
	const last_updated = document.getElementById('last-updated');
	const tokyo_formatter = create_formatters(REFERENCE_TIME_ZONE);

	CITIES.forEach((city) => update_city_card(city, now, tokyo_offset));

	tokyo_reference.textContent = `基準: 東京 ${tokyo_formatter.time.format(now)}`;
	last_updated.textContent = `最終更新: ${tokyo_formatter.time.format(now)}`;
}

/** 都市カードを初期描画 */
function render_city_cards() {
	const city_list = document.getElementById('city-list');
	city_list.innerHTML = CITIES.map(create_city_card).join('');
}

/** Service Worker を登録（GitHub Pages 対応） */
function register_service_worker() {
	if (!('serviceWorker' in navigator)) {
		return;
	}

	window.addEventListener('load', () => {
		navigator.serviceWorker.register('./service-worker.js').catch(() => {
			// 登録失敗時もアプリ本体は動作する
		});
	});
}

/** 初期化 */
function init() {
	render_city_cards();
	update_clock();
	setInterval(update_clock, 1000);
	register_service_worker();
}

init();
