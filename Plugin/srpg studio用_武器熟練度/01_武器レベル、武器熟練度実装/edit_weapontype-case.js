
/*--------------------------------------------------------------------------
  
edit_weapontype-case

■概要
  attackorder_weaponexp, custom-item-weapnlevel, singleton-calculator_custom から呼び出されるメソッドが入っています。
  
■使用方法
  特殊なことをしないのであれば特に変更する必要はありません。
  
  ※replaceWeaponLevelについて
  ItemSentence.WeaponLevel.replaceWeaponLevel は、
  武器レベル、武器熟練度毎に表示するランクを定義しています。
  デフォルトの場合、1～30がランクE, 31～70がランクD, … ,251がランクS,という感じです。
  なので、例えば武器ランクがDの武器を作りたい場合は、武器のカスタムパラメータに{wlv:31}と記載すればいいです。
  
  ※壊れた武器について
  壊れて装備出来ない武器の場合武器レベルの値を300にして下さい（{wlv:300}として下さい）
  
  作成者: CB
  
■更新履歴
  2015/07/06 新規作成
  2015/07/08 使用方法に追記
  2015/08/09 熟練度のクラス上限値に対応
             ※getJyukurendoMaxメソッドを追加。こちらも武器タイプに応じて編集が必要です（上記参照）。
  2016/06/09 バーゲージ表示対応（作者じゃないけど）
  2021/08/22 壊れた武器用の表示に対応（作者じゃないけど）
  2021/09/22 簡易化を実施（作者じゃないけど）
  2021/09/25 簡易化に伴い一部関数呼び出しを変更（作者じゃないけど）


■対応バージョン
　SRPG Studio Version:1.244


■規約
・利用はSRPG Studioを使ったゲームに限ります。
・商用・非商用問いません。フリーです。
・加工等、問題ありません。どんどん改造してください。
・クレジット明記無し　OK
・再配布、転載　OK
・SRPG Studio利用規約は遵守してください。
  
--------------------------------------------------------------------------*/

(function() {


//-----------------------------------------
// 設定
//-----------------------------------------
var WLV_E_String      = 'E';					// 熟練度Eの表示文字
WLV_E_MaxValue        = 30;						// 熟練度Eの最大値

var WLV_D_String      = 'D';					// 熟練度Dの表示文字
WLV_D_MaxValue        = 70;						// 熟練度Dの最大値

var WLV_C_String      = 'C';					// 熟練度Cの表示文字
WLV_C_MaxValue        = 120;					// 熟練度Cの最大値

var WLV_B_String      = 'B';					// 熟練度Bの表示文字
WLV_B_MaxValue        = 180;					// 熟練度Bの最大値

var WLV_A_String      = 'A';					// 熟練度Aの表示文字
WLV_A_MaxValue        = 250;					// 熟練度Aの最大値

var WLV_S_String      = 'S';					// 熟練度Sの表示文字
WLV_S_MaxValue        = 251;					// 熟練度Sの最大値(外部参照可能にしている)

var WLV_BROKEN_String = '-';					// 壊れた武器の必要武器レベルの表示文字
var WeaponBrokenValue = 300;					// 壊れた武器に設定する必要熟練度値


// 武器のwlvに記述する際の定義値
//（熟練度の必要数値を頻繁に調整する場合、武器にwlv:WeaponWLV_Dのように記述しておくと自動で調整されます）
WeaponWLV_E           = 1;						// 熟練度Eの最大値
WeaponWLV_D           = WLV_E_MaxValue+1;		// 熟練度Eの最大値
WeaponWLV_C           = WLV_D_MaxValue+1;		// 熟練度Eの最大値
WeaponWLV_B           = WLV_C_MaxValue+1;		// 熟練度Eの最大値
WeaponWLV_A           = WLV_B_MaxValue+1;		// 熟練度Eの最大値
WeaponWLV_S           = WLV_S_MaxValue;			// 熟練度Eの最大値




//-----------------------------------------
// 以下プログラム
//-----------------------------------------

var WLVConvertTbl = [
	{max: WLV_E_MaxValue, str: WLV_E_String },
	{max: WLV_D_MaxValue, str: WLV_D_String },
	{max: WLV_C_MaxValue, str: WLV_C_String },
	{max: WLV_B_MaxValue, str: WLV_B_String },
	{max: WLV_A_MaxValue, str: WLV_A_String }
];

var WLV_ERR_String    = 'ERR';	// エラー時の表示文字


//-----------------------------
// ParamGroupクラス
//-----------------------------
ParamGroup.getParamWordFromWtype= function(weaponType) {
		var word = this.getWeaponParamWordIndexTbl(weaponType);
		
		if( typeof word !== 'string' ) {
			return null;
		}
		
		return word;
}




//-----------------------------
// ItemControlクラス
//-----------------------------
//武器タイプ毎に参照するクラスボーナスを取得
ItemControl.getClassBonus = function(weaponType, unit){
		var bonus;
		
		if( typeof weaponType !== 'number' ) {
			return 0;
		}
		
		var paramWord = ParamGroup.getParamWordFromWtype(weaponType);
		
		if( paramWord !== null ) {
			bonus = unit.getClass().custom[paramWord];
		}
		
		if(typeof bonus !== 'number') {
			bonus = 0;
		}
		
		return bonus;
};


//武器タイプ毎に参照するアイテムボーナスを設定。
ItemControl.getItemBonus = function(weaponType, item){
		var bonus;
		
		if( typeof weaponType !== 'number' ) {
			return 0;
		}
		
		var paramWord = ParamGroup.getParamWordFromWtype(weaponType);
		
		if( paramWord !== null ) {
			bonus = item.custom[paramWord];
		}
		
		if(typeof bonus !== 'number') {
			bonus = 0;
		}
		
		return bonus;
};


//武器タイプ毎に参照するユニットボーナスを設定。
ItemControl.getUnitBonus = function(weaponType, unit){
		var bonus;
		
		if( typeof weaponType !== 'number' ) {
			return 1;
		}
		
		var paramWord = ParamGroup.getParamWordFromWtype(weaponType);
		
		if( paramWord !== null ) {
			bonus = unit.custom[paramWord];
		}
		
		if(typeof bonus !== 'number') {
			bonus = 1;
		}
		
		return bonus;
};




//-----------------------------
// NormalAttackOrderBuilderクラス
//-----------------------------
// 武器タイプ毎に対応する熟練度に、武器経験値を加算する。
NormalAttackOrderBuilder._addWeaponExp = function(unit, wexp, weaponType){
		var value;
		var index = ParamGroup.getWeaponWtypeIndexTbl(weaponType);
		
		if( typeof index === 'number' && index !== -1 ) {
			value = wexp + ParamGroup.getUnitValue(unit, index);
			ParamGroup.setUnitValue(unit, index, value);
		}
		
		return true;
};




//-----------------------------
// AbilityCalculatorクラス
//-----------------------------
// ↓★2015/8/9追加
// 武器タイプに対応した熟練度の上限値を取得する。
AbilityCalculator.getJyukurendoMax = function(weaponType, unit) {
		var maxValue = WLV_S_MaxValue;
		var index = ParamGroup.getWeaponWtypeIndexTbl(weaponType);
		
		if( typeof index === 'number' && index !== -1 ) {
			maxValue = ParamGroup.getMaxValue(unit, index);
		}
		
		return maxValue;
};


// 武器タイプに対応した熟練度を取得する。
AbilityCalculator.getJyukurendo = function(unit, weapon) {
		var weaponType = weapon.custom.wtype;
		var classBns = ItemControl.getClassBonus(weaponType, unit);
		var itemBns  = ItemControl.getItemBonus(weaponType, weapon);
		var unitBns  = ItemControl.getUnitBonus(weaponType, unit);
		var totalValue = classBns + itemBns + unitBns;
		var MaxValue = AbilityCalculator.getJyukurendoMax(weaponType, unit);
		
		// ↓2015/8/9追加
		//熟練度の合計がクラスの上限値を上回っている場合、熟練度にクラスの上限値を代入
		if (totalValue > MaxValue) {
			totalValue = MaxValue;
		}
		
		return totalValue;
};




//-----------------------------
// ItemSentence.WeaponLevelクラス
//-----------------------------
// 武器レベル、熟練度の値毎に表示する文字を設定
ItemSentence.WeaponLevel.replaceWeaponLevel = function(wlv) {
		var i, data;
		var cnt = WLVConvertTbl.length;
		
		// 武器熟練度がWeaponBrokenValueの値なら'-'を表示
		if ( wlv === WeaponBrokenValue ) {
			return WLV_BROKEN_String;
		}
		
		if ( wlv < 1 ) {
			return WLV_ERR_String;
		}
		
		for( i = 0;i < cnt;i++ ) {
			data = WLVConvertTbl[i];
			if( wlv <= data.max ) {
				return data.str;
			}
		}
		
		return WLV_S_String;
}


// 現在の武器レベルでの最小値を取得
ItemSentence.WeaponLevel.getNowWeaponLevelMin = function(wlv) {
		var i, data;
		var cnt = WLVConvertTbl.length;
		var min_value = 0;
		
		if (wlv < 1) {
			return 0;
		}
		
		for( i = 0;i < cnt;i++ ) {
			data = WLVConvertTbl[i];
			if( wlv <= data.max ) {
				return min_value;
			}
			min_value = data.max+1;
		}
		
		return WLV_S_MaxValue;
}


// 武器レベル、熟練度の値毎に表示する文字を設定
ItemSentence.WeaponLevel.getNowWeaponLevelMax = function(wlv) {
		var i, data;
		var cnt = WLVConvertTbl.length;
		
		if (wlv < 1) {
			return WLV_E_MaxValue;
		}
		
		for( i = 0;i < cnt;i++ ) {
			data = WLVConvertTbl[i];
			if( wlv <= data.max ) {
				return data.max;
			}
		}
		
		return WLV_S_MaxValue;
}


})();
