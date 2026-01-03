
/*--------------------------------------------------------------------------
  
　wand-level

■概要
  杖の武器レベル、武器経験値、熟練度を実装します。
  
■使用方法
  custom-unit-jyukurendo、custom-item-weapnlevelと併用して下さい。
  
  杖のカスタムパラメータに{wlv: 6, wexp: 1}のように設定します。
  {wlv: 6}   武器レベルが6の意味。ユニットの武器熟練度がこの武器レベルを上回る場合に、武器が装備できます。
             ※デフォルトでは{wlv: 1}で設定してあります。
  {wexp: 1}  武器経験値が1の意味。戦闘後に武器経験値*攻撃回数の武器経験値をユニットが取得します。
  
  ユニットのカスタムパラメータに{wand: 71, wandGrowthBonus: 80}のように設定します。
  (杖熟練度の初期値が71、成長値が80%の意味)
  
  杖熟練度ボーナスを持たせたいクラスのカスタムパラメータに{wand: 31, wandMax:121}のように設定します。
  {wand: 1}  ユニットがこのクラスに属している場合に、杖熟練度が+31されます。
  {wandMax: 121}  ユニットがこのクラスに属している場合、杖熟練度の上限値が121になります(設定なしの場合251)。
  
  ほぼ全てにおいて武器と同じ仕様(custom-item-weapnlevel参照)ですが、杖の場合はwtypeを設定する必要はありません。
  
  杖の使用時、杖の武器経験値をユニットの杖熟練度に加算します。
  
  作成者: CB
  
■更新履歴
  2015/07/06 新規作成
  2015/08/09 熟練度のクラス上限値に対応
  2015/10/05 封印のステート処理に対応出来ていなかった部分を修正（作者じゃないけど）
  2015/12/25 武器熟練度Lvアップ表示処理対応に伴い、処理修正（作者じゃないけど）
  2016/01/11 1.048対応（作者じゃないけど）
  2016/07/26 1.085対応（作者じゃないけど）
  2016/09/24 1.094対応（作者じゃないけど）
  2018/12/01 「00_武器タイプ：杖を増やす.js」との併用に対応（作者じゃないけど）
  2019/04/24 説明文を修正
  2021/09/22 簡易化を実施（作者じゃないけど）
             00_武器タイプ：杖を増やす.jsとの併用に対応（作者じゃないけど）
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

// 杖
var isWNDUse         = true;				// 杖熟練度を使用するかどうか（true:使用する false:使用しない）
var WND_ParamName    = '杖';				// 武器タイプ名
var WND_isWand       = 0;					// 杖タイプ　デフォルトの杖（0固定）
var WND_ParamWord    = 'wand';				// 熟練度
var WND_GrowthWord   = 'wandGrowthBonus';	// 成長率
var WND_ParamMaxWord = 'wandMax';			// 上限
var WND_DopingWord   = 'wandDoping';		// ドーピング
var WND_WType        = 101;					// wtype:101

// 杖2（追加）
var isWN2Use         = false;				// 杖2熟練度を使用するかどうか（true:使用する false:使用しない）
var WN2_ParamName    = '杖2';				// 武器タイプ名
var WN2_isWand       = 1;					// 杖タイプ（00_武器タイプ：杖を増やす.jsで追加した杖タイプ{isWand:1}用）
var WN2_ParamWord    = 'wnd2';				// 熟練度
var WN2_GrowthWord   = 'wnd2GrowthBonus';	// 成長率
var WN2_ParamMaxWord = 'wnd2Max';			// 上限
var WN2_DopingWord   = 'wnd2Doping';		// ドーピング
var WN2_WType        = 102;					// wtype:102

// 杖3（追加）
var isWN3Use         = false;				// 杖3熟練度を使用するかどうか（true:使用する false:使用しない）
var WN3_ParamName    = '杖3';				// 武器タイプ名
var WN3_isWand       = 2;					// 杖タイプ（00_武器タイプ：杖を増やす.jsで追加した杖タイプ{isWand:2}用）
var WN3_ParamWord    = 'wnd3';				// 熟練度
var WN3_GrowthWord   = 'wnd3GrowthBonus';	// 成長率
var WN3_ParamMaxWord = 'wnd3Max';			// 上限
var WN3_DopingWord   = 'wnd3Doping';		// ドーピング
var WN3_WType        = 103;					// wtype:103




//-----------------------------------------
// 以下プログラム
//-----------------------------------------
ParamType.ADDBaseValue = 9000;			// 既存の数値と一致しない値に設定

//-----------------------------
// UnitParameter.WANDなどの杖熟練度クラス
//-----------------------------
//熟練度:杖
UnitParameter.WAND = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return WND_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// 杖の場合使用しません
		return WND_WType;
	},
	
	isWand: function() {
		return true;
	},
	
	getWandType: function() {			// 
		return WND_isWand;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return WND_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return WND_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return WND_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return WND_DopingWord;
	},
	
	getParameterName: function() {
		return WND_ParamName;
	}
}
);


//熟練度:杖2
UnitParameter.WN2 = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return WN2_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// 杖の場合使用しません
		return WN2_WType;
	},
	
	isWand: function() {
		return true;
	},
	
	getWandType: function() {			// 
		return WN2_isWand;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return WN2_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return WN2_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return WN2_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return WN2_DopingWord;
	},
	
	getParameterName: function() {
		return WN2_ParamName;
	}
}
);


//熟練度:杖3
UnitParameter.WN3 = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return WN3_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// 杖の場合使用しません
		return WN3_WType;
	},
	
	isWand: function() {
		return true;
	},
	
	getWandType: function() {			// 
		return WN3_isWand;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return WN3_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return WN3_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return WN3_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return WN3_DopingWord;
	},
	
	getParameterName: function() {
		return WN3_ParamName;
	}
}
);




//-----------------------------
// ParamGroupクラス
//-----------------------------
// 作成した杖熟練度をユニットパラメータに追加
var alias1 = ParamGroup._configureUnitParameters;
ParamGroup._configureUnitParameters = function(groupArray) {
		var wtype;
		
		alias1.call(this, groupArray);
		
		if( isWNDUse === true ) {
			groupArray.appendObject(UnitParameter.WAND);
			wtype = UnitParameter.WAND.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.WAND.getParamWord());
		}
		
		if( isWN2Use === true ) {
			groupArray.appendObject(UnitParameter.WN2);
			wtype = UnitParameter.WN2.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.WN2.getParamWord());
		}
		
		if( isWN3Use === true ) {
			groupArray.appendObject(UnitParameter.WN3);
			wtype = UnitParameter.WN3.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.WN3.getParamWord());
		}
		
		this.setJukurendoEndIndex(groupArray.length);
};


// 杖に対応したParamGroupの能力値を取得する
ParamGroup.getWandParamGroup = function(unit, item) {
		var i = ParamGroup.getJukurendoStartIndex();	// 移動力の次のパラメータ位置を取得し、iに入れる
		var count = ParamGroup.getJukurendoEndIndex();
		
		// 従来の形式なら杖UnitParameter.WANDを取得する
		if( typeof isWandTypeExtra === 'undefined' ) {
			for (; i < count; i++){
				if( typeof ParamGroup._objectArray[i].isWand !== 'undefined' ) {
					if( ParamGroup._objectArray[i].isWand() === true ) {
						return ParamGroup._objectArray[i];
					}
				}
			}
		}
		// 00_武器タイプ：杖を増やす.jsを追加した場合、getWandType関数を使用して該当する熟練度を取得
		else {
			var wandTypeId = WandChecker.getWandTypeId(item);
			
			if( wandTypeId === -1 ) {
				return null;
			}
			
			for (; i < count; i++){
				if( typeof ParamGroup._objectArray[i].isWand !== 'undefined' ) {
					if( ParamGroup._objectArray[i].isWand() === true ) {
						if( wandTypeId === ParamGroup._objectArray[i].getWandType() ) {
							return ParamGroup._objectArray[i];
						}
					}
				}
			}
		}
		
		return null;
}




//-----------------------------
// ItemInfoWindowクラス
//-----------------------------
// アイテムのヘルプウインドウに表示する情報を設定
var alias3 = ItemInfoWindow._configureItem;
ItemInfoWindow._configureItem = function(groupArray) {
		alias3.call(this, groupArray);
		
		var isWand = this._item.isWand();
		
		// 武器タイプ追加の場合
		if( typeof isWandTypeExtra !== 'undefined' ) {
			isWand = WandChecker.isWand(this._item);
		}
		
		if(isWand) {
			groupArray.appendObject(ItemSentence.WeaponLevel);
			groupArray.appendObject(ItemSentence.WeaponExp);
		}
};




//-----------------------------
// ItemControlクラス
//-----------------------------
// アイテムの使用可否
var alias2 = ItemControl.isItemUsable;
ItemControl.isItemUsable = function(unit, item) {

		// ここまでのItemControl.isItemUsable()処理（オリジナルの判定処理など）を呼び出す
		var result = alias2.call(this, unit, item);
		
		// falseの場合ここまでの処理で使用不可の結果が出ているので、falseを返して終了
		if( result == false ) {
			return false;
		}
		
		var isWand = item.isWand();
		// 武器タイプ追加の場合
		if( typeof isWandTypeExtra !== 'undefined' ) {
			isWand = WandChecker.isWand(item);
		}
		
		// 杖でなければ従来通りの処理結果を返す
		if (!isWand) {
			return result;
		}
		
		// 以降、杖レベルによる使用可否判定を実施
		// （杖を使用出来るクラスか？といった標準の判定はalias2.call実施時にオリジナルで判定されている筈なので、以降では省略している）
		
		var wand = ParamGroup.getWandParamGroup(unit, item);
		if( wand === null ) {
			return false;
		}
		
		var unitwand = wand.getUnitValue(unit) + wand.getParameterBonus(unit.getClass()) + wand.getParameterBonus(item);
		var unitwandMax = wand.getMaxValue(unit);
		var wlv = 1;
		
		// ↓2015/8/9追加
		//熟練度の合計がクラスの上限値を上回っている場合、熟練度にクラスの上限値を代入
		if(unitwand > unitwandMax) {
			unitwand = unitwandMax;
		}
		
		if(typeof item.custom.wlv === 'number') {
			wlv = item.custom.wlv;
		}
		
		// 杖を使用できるのは、ユニットの熟練度が杖の武器レベルを上回っていることが条件とする
		if (unitwand < wlv) {
			return false;
		}
		
		return true;
};




//-----------------------------
// ItemExpFlowEntryクラス
//-----------------------------
// 杖使用時の処理
var alias4 = ItemExpFlowEntry._completeMemberData;
ItemExpFlowEntry._completeMemberData = function(itemUseParent) {
		var result = alias4.call(this, itemUseParent);
		
		var itemTargetInfo = itemUseParent.getItemTargetInfo();
		var wexp = 1;
		var wand = null;
		
		var isWand = itemTargetInfo.item.isWand();
		// 武器タイプ追加の場合
		if( typeof isWandTypeExtra !== 'undefined' ) {
			isWand = WandChecker.isWand(itemTargetInfo.item);
		}
		
		// ↓杖の武器経験値を加算する処理
		if (isWand) {
			// 武器熟練度加算前のデータを退避
			itemTargetInfo._unitPlayerOldArr = [];
			itemTargetInfo._unitPlayerOldArr = ParamGroup.getParamJukurendoArray(itemTargetInfo.unit);
			
			// 武器熟練度加算前の自軍ユニットを退避
			if(typeof itemTargetInfo.item.custom.wexp === 'number') {
				wexp = itemTargetInfo.item.custom.wexp;
			}
			
			wand = ParamGroup.getWandParamGroup(itemTargetInfo.unit, itemTargetInfo.item);
			if( wand !== null ) {
				wand.setUnitValue(itemTargetInfo.unit, wexp + wand.getUnitValue(itemTargetInfo.unit));
			}
		}
		// ↑杖の武器経験値を加算する処理
		
		return result;
};


})();