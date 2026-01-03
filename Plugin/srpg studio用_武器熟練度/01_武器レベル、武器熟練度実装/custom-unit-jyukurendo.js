
/*--------------------------------------------------------------------------
  
  custom-unit-jyukurendo

■概要
  ユニットのステータスに武器毎の熟練度を追加します。GBA版FEの武器レベルのようなものです。
  公式で配布されている、熟練度を追加するスクリプトとは併用しないで下さい。
  
■使用方法
  custom-item-weapnlevelと併用してください。
  
  ユニットのカスタムパラメータに{swd: 71, swdGrowthBonus: 80}のように設定します。
  (剣熟練度の初期値が71、成長値が80%の意味)
  
  剣熟練度ボーナスを持たせたいクラスのカスタムパラメータに{swd: 31, swdMax:121}のように設定します。
  {swd: 31}  ユニットがこのクラスに属している場合に、剣熟練度が+31されます。
  {swdMax: 121}  ユニットがこのクラスに属している場合、剣熟練度の上限値が121になります(設定なしの場合251)。
  
  武器や道具のカスタムパラメータに{swd: 71}のように設定すると、以下の効果があります。
    武器　{swd: 71} この武器を"装備"している場合、剣熟練度+71。武器タイプによって変わります。初期値は0
    道具　{swd: 71} この道具を"所持"している場合、剣熟練度+71（同一種類の道具を複数所持しても効果は重複しません）

  ドーピングアイテムのカスタムパラメータに{swdDoping: 71}のように設定すると、以下の効果があります。
    ・このドーピングアイテムを使用すると、ユニットの剣熟練度に+71されます。
      以下のカスタムパラメータが使用可能です（XXには数値が入ります）
        剣熟練度のドーピング  　{swdDoping:XX}
        槍熟練度のドーピング  　{lncDoping:XX}
        斧熟練度のドーピング  　{axeDoping:XX}
        弓熟練度のドーピング  　{arwDoping:XX}
        魔法熟練度のドーピング　{mgcDoping:XX}

  熟練度を設定していない武器タイプについては、熟練度1として扱われます。
  (デフォルトでは武器レベルが1に設定されるので、カスタムパラメータwlvを渡していない武器は装備可能な状態)
  
  パラメータ名(getParameterNameのreturn値)は、対応する武器タイプの名前と同じにして下さい。
  unitmenu-weaponlevelwindowで、正しく熟練度を表示できなくなります。
  
  新たに武器熟練度を作成したい場合は、この内容をコピーして作って下さい。
  
■マスタースキルについて
    マスタースキルは以下の条件を満たすと獲得できます。
      ・custom-unit-jyukurendo.js内に追加したXXX_MasterSklId（剣ならSWD_MasterSklId）に0以上の値を指定する

    獲得したマスタースキルは以下の条件を満たした時に発現（ステータスを確認した時に表示され効果を発揮する）します。
      ・武器熟練度がS（edit_weapontype-case.js内のWLV_S_MaxValueで指定する値）になった武器種の武器を装備する

    ステータス画面でスキルのヘルプを見た時の「マスター スキル」の文言は
    masterskill.js内の設定を変える事で変更出来ます。

    マスタースキルは武器種毎に指定出来ます。ただし杖には設定出来ません。
    また武器熟練度がSになった時にメッセージ表示するには武器熟練度Lvアップ表示.js内部の設定を変える必要があります。


  作成者: CB
  
■更新履歴
  2015/07/04 新規作成
  2015/10/05 ステータス画面で熟練度が表示されないよう修正（作者じゃないけど）
  2016/01/11 1.048対応（作者じゃないけど）
  2016/07/26 1.085対応（作者じゃないけど）
  2016/09/24 1.094対応（作者じゃないけど）
  2019/04/24 説明文を修正（作者じゃないけど）
  2021/09/22 簡易化を実施（作者じゃないけど）
  2021/09/25 処理高速化（作者じゃないけど）
  2023/04/22 マスタースキルの指定用設定を追加（作者じゃないけど）


■対応バージョン
　SRPG Studio Version:1.280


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

// 剣
var isSWDUse         = true;				// 剣熟練度を使用するかどうか（true:使用する false:使用しない）
var SWD_ParamName    = '剣';				// 武器タイプ名
var SWD_WType        = 0;					// wtype:0
var SWD_ParamWord    = 'swd';				// 熟練度
var SWD_GrowthWord   = 'swdGrowthBonus';	// 成長率
var SWD_ParamMaxWord = 'swdMax';			// 上限
var SWD_DopingWord   = 'swdDoping';			// ドーピング
var SWD_MasterSklId  = -1;					// マスタースキルID

// 槍
var isLNCUse         = true;				// 槍熟練度を使用するかどうか（true:使用する false:使用しない）
var LNC_ParamName    = '槍';				// 武器タイプ名
var LNC_WType        = 1;					// wtype:1
var LNC_ParamWord    = 'lnc';				// 熟練度
var LNC_GrowthWord   = 'lncGrowthBonus';	// 成長率
var LNC_ParamMaxWord = 'lncMax';			// 上限
var LNC_DopingWord   = 'lncDoping';			// ドーピング
var LNC_MasterSklId  = -1;					// マスタースキルID

// 斧
var isAXEUse         = true;				// 斧熟練度を使用するかどうか（true:使用する false:使用しない）
var AXE_ParamName    = '斧';				// 武器タイプ名
var AXE_WType        = 2;					// wtype:2
var AXE_ParamWord    = 'axe';				// 熟練度
var AXE_GrowthWord   = 'axeGrowthBonus';	// 成長率
var AXE_ParamMaxWord = 'axeMax';			// 上限
var AXE_DopingWord   = 'axeDoping';			// ドーピング
var AXE_MasterSklId  = -1;					// マスタースキルID

// 弓
var isARWUse         = true;				// 弓熟練度を使用するかどうか（true:使用する false:使用しない）
var ARW_ParamName    = '弓';				// 武器タイプ名
var ARW_WType        = 3;					// wtype:3
var ARW_ParamWord    = 'arw';				// 熟練度
var ARW_GrowthWord   = 'arwGrowthBonus';	// 成長率
var ARW_ParamMaxWord = 'arwMax';			// 上限
var ARW_DopingWord   = 'arwDoping';			// ドーピング
var ARW_MasterSklId  = -1;					// マスタースキルID

// 魔法
var isMGCUse         = true;				// 魔法熟練度を使用するかどうか（true:使用する false:使用しない）
var MGC_ParamName    = '魔法';				// 武器タイプ名
var MGC_WType        = 4;					// wtype:4
var MGC_ParamWord    = 'mgc';				// 熟練度
var MGC_GrowthWord   = 'mgcGrowthBonus';	// 成長率
var MGC_ParamMaxWord = 'mgcMax';			// 上限
var MGC_DopingWord   = 'mgcDoping';			// ドーピング
var MGC_MasterSklId  = -1;					// マスタースキルID

// AAA（追加）
var isAAAUse         = false;				// AAA熟練度を使用するかどうか（true:使用する false:使用しない）
var AAA_ParamName    = 'AAA';				// 武器タイプ名
var AAA_WType        = 5;					// wtype:5
var AAA_ParamWord    = 'aaa';				// 熟練度
var AAA_GrowthWord   = 'aaaGrowthBonus';	// 成長率
var AAA_ParamMaxWord = 'aaaMax';			// 上限
var AAA_DopingWord   = 'aaaDoping';			// ドーピング
var AAA_MasterSklId  = -1;					// マスタースキルID

// BBB（追加）
var isBBBUse         = false;				// BBB熟練度を使用するかどうか（true:使用する false:使用しない）
var BBB_ParamName    = 'BBB';				// 武器タイプ名
var BBB_WType        = 6;					// wtype:6
var BBB_ParamWord    = 'bbb';				// 熟練度
var BBB_GrowthWord   = 'bbbGrowthBonus';	// 成長率
var BBB_ParamMaxWord = 'bbbMax';			// 上限
var BBB_DopingWord   = 'bbbDoping';			// ドーピング
var BBB_MasterSklId  = -1;					// マスタースキルID

// CCC（追加）
var isCCCUse         = false;				// CCC熟練度を使用するかどうか（true:使用する false:使用しない）
var CCC_ParamName    = 'CCC';				// 武器タイプ名
var CCC_WType        = 7;					// wtype:7
var CCC_ParamWord    = 'ccc';				// 熟練度
var CCC_GrowthWord   = 'cccGrowthBonus';	// 成長率
var CCC_ParamMaxWord = 'cccMax';			// 上限
var CCC_DopingWord   = 'cccDoping';			// ドーピング
var CCC_MasterSklId  = -1;					// マスタースキルID

// DDD（追加）
var isDDDUse         = false;				// DDD熟練度を使用するかどうか（true:使用する false:使用しない）
var DDD_ParamName    = 'DDD';				// 武器タイプ名
var DDD_WType        = 8;					// wtype:8
var DDD_ParamWord    = 'ddd';				// 熟練度:ddd
var DDD_GrowthWord   = 'dddGrowthBonus';	// 成長率
var DDD_ParamMaxWord = 'dddMax';			// 上限
var DDD_DopingWord   = 'dddDoping';			// ドーピング
var DDD_MasterSklId  = -1;					// マスタースキルID

// EEE（追加）
var isEEEUse         = false;				// EEE熟練度を使用するかどうか（true:使用する false:使用しない）
var EEE_ParamName    = 'EEE';				// 武器タイプ名
var EEE_WType        = 9;					// wtype:9
var EEE_ParamWord    = 'eee';				// 熟練度
var EEE_GrowthWord   = 'eeeGrowthBonus';	// 成長率
var EEE_ParamMaxWord = 'eeeMax';			// 上限
var EEE_DopingWord   = 'eeeDoping';			// ドーピング
var EEE_MasterSklId  = -1;					// マスタースキルID

// FFF（追加）
var isFFFUse         = false;				// FFF熟練度を使用するかどうか（true:使用する false:使用しない）
var FFF_ParamName    = 'FFF';				// 武器タイプ名
var FFF_WType        = 10;					// wtype:10
var FFF_ParamWord    = 'fff';				// 熟練度
var FFF_GrowthWord   = 'fffGrowthBonus';	// 成長率
var FFF_ParamMaxWord = 'fffMax';			// 上限
var FFF_DopingWord   = 'fffDoping';			// ドーピング
var FFF_MasterSklId  = -1;					// マスタースキルID

// GGG（追加）
var isGGGUse         = false;				// GGG熟練度を使用するかどうか（true:使用する false:使用しない）
var GGG_ParamName    = 'GGG';				// 武器タイプ名
var GGG_WType        = 11;					// wtype:11
var GGG_ParamWord    = 'ggg';				// 熟練度
var GGG_GrowthWord   = 'gggGrowthBonus';	// 成長率
var GGG_ParamMaxWord = 'gggMax';			// 上限
var GGG_DopingWord   = 'gggDoping';			// ドーピング
var GGG_MasterSklId  = -1;					// マスタースキルID

// HHH（追加）
var isHHHUse         = false;				// HHH熟練度を使用するかどうか（true:使用する false:使用しない）
var HHH_ParamName    = 'HHH';				// 武器タイプ名
var HHH_WType        = 12;					// wtype:12
var HHH_ParamWord    = 'hhh';				// 熟練度
var HHH_GrowthWord   = 'hhhGrowthBonus';	// 成長率
var HHH_ParamMaxWord = 'hhhMax';			// 上限
var HHH_DopingWord   = 'hhhDoping';			// ドーピング
var HHH_MasterSklId  = -1;					// マスタースキルID

// III（追加）
var isIIIUse         = false;				// III熟練度を使用するかどうか（true:使用する false:使用しない）
var III_ParamName    = 'III';				// 武器タイプ名
var III_WType        = 13;					// wtype:13
var III_ParamWord    = 'iii';				// 熟練度
var III_GrowthWord   = 'iiiGrowthBonus';	// 成長率
var III_ParamMaxWord = 'iiiMax';			// 上限
var III_DopingWord   = 'iiiDoping';			// ドーピング
var III_MasterSklId  = -1;					// マスタースキルID

// JJJ（追加）
var isJJJUse         = false;				// JJJ熟練度を使用するかどうか（true:使用する false:使用しない）
var JJJ_ParamName    = 'JJJ';				// 武器タイプ名
var JJJ_WType        = 14;					// wtype:14
var JJJ_ParamWord    = 'jjj';				// 熟練度
var JJJ_GrowthWord   = 'jjjGrowthBonus';	// 成長率
var JJJ_ParamMaxWord = 'jjjMax';			// 上限
var JJJ_DopingWord   = 'jjjDoping';			// ドーピング
var JJJ_MasterSklId  = -1;					// マスタースキルID

// KKK（追加）
var isKKKUse         = false;				// JJJ熟練度を使用するかどうか（true:使用する false:使用しない）
var KKK_ParamName    = 'KKK';				// 武器タイプ名
var KKK_WType        = 15;					// wtype:14
var KKK_ParamWord    = 'kkk';				// 熟練度
var KKK_GrowthWord   = 'kkkGrowthBonus';	// 成長率
var KKK_ParamMaxWord = 'kkkMax';			// 上限
var KKK_DopingWord   = 'kkkDoping';			// ドーピング
var KKK_MasterSklId  = -1;					// マスタースキルID

// LLL（追加）
var isLLLUse         = false;				// JJJ熟練度を使用するかどうか（true:使用する false:使用しない）
var LLL_ParamName    = 'LLL';				// 武器タイプ名
var LLL_WType        = 16;					// wtype:14
var LLL_ParamWord    = 'lll';				// 熟練度
var LLL_GrowthWord   = 'lllGrowthBonus';	// 成長率
var LLL_ParamMaxWord = 'lllMax';			// 上限
var LLL_DopingWord   = 'lllDoping';			// ドーピング
var LLL_MasterSklId  = -1;					// マスタースキルID

// MMM（追加）
var isMMMUse         = false;				// JJJ熟練度を使用するかどうか（true:使用する false:使用しない）
var MMM_ParamName    = 'MMM';				// 武器タイプ名
var MMM_WType        = 17;					// wtype:14
var MMM_ParamWord    = 'mmm';				// 熟練度
var MMM_GrowthWord   = 'mmmGrowthBonus';	// 成長率
var MMM_ParamMaxWord = 'mmmMax';			// 上限
var MMM_DopingWord   = 'mmmDoping';			// ドーピング
var MMM_MasterSklId  = -1;					// マスタースキルID

// NNN（追加）
var isNNNUse         = false;				// JJJ熟練度を使用するかどうか（true:使用する false:使用しない）
var NNN_ParamName    = 'NNN';				// 武器タイプ名
var NNN_WType        = 18;					// wtype:14
var NNN_ParamWord    = 'nnn';				// 熟練度
var NNN_GrowthWord   = 'nnnGrowthBonus';	// 成長率
var NNN_ParamMaxWord = 'nnnMax';			// 上限
var NNN_DopingWord   = 'nnnDoping';			// ドーピング
var NNN_MasterSklId  = -1;					// マスタースキルID

// OOO（追加）
var isOOOUse         = false;				// JJJ熟練度を使用するかどうか（true:使用する false:使用しない）
var OOO_ParamName    = 'OOO';				// 武器タイプ名
var OOO_WType        = 19;					// wtype:14
var OOO_ParamWord    = 'ooo';				// 熟練度
var OOO_GrowthWord   = 'oooGrowthBonus';	// 成長率
var OOO_ParamMaxWord = 'oooMax';			// 上限
var OOO_DopingWord   = 'oooDoping';			// ドーピング
var OOO_MasterSklId  = -1;					// マスタースキルID




//-----------------------------------------
// 以下プログラム
//-----------------------------------------
ParamType.ADDBaseValue = 9000;			// 既存の数値と一致しない値に設定

//-----------------------------
// UnitParameter.SWDクラス
//-----------------------------
//熟練度:剣
UnitParameter.SWD = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return SWD_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// この種類の武器にカスタムパラメータ{wtype:XX}で指定する値（剣はwtype:0）
		return SWD_WType;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return SWD_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return SWD_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return SWD_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return SWD_DopingWord;
	},
	
	getParameterName: function() {		// 武器タイプ名
		return SWD_ParamName;
	},
	
	_getMasterSkillId: function() {
		return SWD_MasterSklId;
	}
}
);




//-----------------------------
// UnitParameter.LNCクラス
//-----------------------------
//熟練度:槍
UnitParameter.LNC = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return LNC_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// この種類の武器にカスタムパラメータ{wtype:XX}で指定する値（槍はwtype:1）
		return LNC_WType;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return LNC_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return LNC_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return LNC_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return LNC_DopingWord;
	},
	
	getParameterName: function() {		// 武器タイプ名
		return LNC_ParamName;
	},
	
	_getMasterSkillId: function() {
		return LNC_MasterSklId;
	}
}
);




//-----------------------------
// UnitParameter.AXEクラス
//-----------------------------
//熟練度:斧
UnitParameter.AXE = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return AXE_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// この種類の武器にカスタムパラメータ{wtype:XX}で指定する値（斧はwtype:2）
		return AXE_WType;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return AXE_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return AXE_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return AXE_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return AXE_DopingWord;
	},
	
	getParameterName: function() {		// 武器タイプ名
		return AXE_ParamName;
	},
	
	_getMasterSkillId: function() {
		return AXE_MasterSklId;
	}
}
);




//-----------------------------
// UnitParameter.ARWクラス
//-----------------------------
//熟練度:弓
UnitParameter.ARW = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return ARW_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// この種類の武器にカスタムパラメータ{wtype:XX}で指定する値（弓はwtype:3）
		return ARW_WType;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return ARW_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return ARW_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return ARW_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return ARW_DopingWord;
	},
	
	getParameterName: function() {		// 武器タイプ名
		return ARW_ParamName;
	},
	
	_getMasterSkillId: function() {
		return ARW_MasterSklId;
	}
}
);




//-----------------------------
// UnitParameter.MGCクラス
//-----------------------------
//熟練度:魔法
UnitParameter.MGC = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return MGC_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// この種類の武器にカスタムパラメータ{wtype:XX}で指定する値（魔法はwtype:4）
		return MGC_WType;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return MGC_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return MGC_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return MGC_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return MGC_DopingWord;
	},
	
	getParameterName: function() {		// 武器タイプ名
		return MGC_ParamName;
	},
	
	_getMasterSkillId: function() {
		return MGC_MasterSklId;
	}
}
);




//-----------------------------
// UnitParameter.AAAクラス
//-----------------------------
// 熟練度:AAA(追加用)
UnitParameter.AAA = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return AAA_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// この種類の武器にカスタムパラメータ{wtype:XX}で指定する値（wtype:5）
		return AAA_WType;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return AAA_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return AAA_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return AAA_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return AAA_DopingWord;
	},
	
	getParameterName: function() {
		return AAA_ParamName;
	},
	
	_getMasterSkillId: function() {
		return AAA_MasterSklId;
	}
}
);




//-----------------------------
// UnitParameter.BBBクラス
//-----------------------------
// 熟練度:BBB(追加用)
UnitParameter.BBB = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return BBB_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// この種類の武器にカスタムパラメータ{wtype:XX}で指定する値（wtype:6）
		return BBB_WType;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return BBB_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return BBB_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return BBB_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return BBB_DopingWord;
	},
	
	getParameterName: function() {
		return BBB_ParamName;
	},
	
	_getMasterSkillId: function() {
		return BBB_MasterSklId;
	}
}
);




//-----------------------------
// UnitParameter.CCCクラス
//-----------------------------
// 熟練度:CCC(追加用)
UnitParameter.CCC = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return CCC_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// この種類の武器にカスタムパラメータ{wtype:XX}で指定する値（wtype:7）
		return CCC_WType;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return CCC_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return CCC_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return CCC_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return CCC_DopingWord;
	},
	
	getParameterName: function() {
		return CCC_ParamName;
	},
	
	_getMasterSkillId: function() {
		return CCC_MasterSklId;
	}
}
);




//-----------------------------
// UnitParameter.DDDクラス
//-----------------------------
// 熟練度:DDD(追加用)
UnitParameter.DDD = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return DDD_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// この種類の武器にカスタムパラメータ{wtype:XX}で指定する値（wtype:8）
		return DDD_WType;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return DDD_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return DDD_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return DDD_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return DDD_DopingWord;
	},
	
	getParameterName: function() {
		return DDD_ParamName;
	},
	
	_getMasterSkillId: function() {
		return DDD_MasterSklId;
	}
}
);




//-----------------------------
// UnitParameter.EEEクラス
//-----------------------------
// 熟練度:EEE(追加用)
UnitParameter.EEE = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return EEE_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// この種類の武器にカスタムパラメータ{wtype:XX}で指定する値（wtype:9）
		return EEE_WType;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return EEE_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return EEE_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return EEE_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return EEE_DopingWord;
	},
	
	getParameterName: function() {
		return EEE_ParamName;
	},
	
	_getMasterSkillId: function() {
		return EEE_MasterSklId;
	}
}
);




//-----------------------------
// UnitParameter.FFFクラス
//-----------------------------
// 熟練度:FFF(追加用)
UnitParameter.FFF = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return FFF_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// この種類の武器にカスタムパラメータ{wtype:XX}で指定する値（wtype:10）
		return FFF_WType;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return FFF_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return FFF_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return FFF_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return FFF_DopingWord;
	},
	
	getParameterName: function() {
		return FFF_ParamName;
	},
	
	_getMasterSkillId: function() {
		return FFF_MasterSklId;
	}
}
);




//-----------------------------
// UnitParameter.GGGクラス
//-----------------------------
// 熟練度:GGG(追加用)
UnitParameter.GGG = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return GGG_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// この種類の武器にカスタムパラメータ{wtype:XX}で指定する値（wtype:11）
		return GGG_WType;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return GGG_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return GGG_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return GGG_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return GGG_DopingWord;
	},
	
	getParameterName: function() {
		return GGG_ParamName;
	},
	
	_getMasterSkillId: function() {
		return GGG_MasterSklId;
	}
}
);




//-----------------------------
// UnitParameter.HHHクラス
//-----------------------------
// 熟練度:HHH(追加用)
UnitParameter.HHH = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return HHH_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// この種類の武器にカスタムパラメータ{wtype:XX}で指定する値（wtype:12）
		return HHH_WType;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return HHH_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return HHH_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return HHH_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return HHH_DopingWord;
	},
	
	getParameterName: function() {
		return HHH_ParamName;
	},
	
	_getMasterSkillId: function() {
		return HHH_MasterSklId;
	}
}
);




//-----------------------------
// UnitParameter.IIIクラス
//-----------------------------
// 熟練度:III(追加用)
UnitParameter.III = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return III_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// この種類の武器にカスタムパラメータ{wtype:XX}で指定する値（wtype:13）
		return III_WType;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return III_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return III_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return III_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return III_DopingWord;
	},
	
	getParameterName: function() {
		return III_ParamName;
	},
	
	_getMasterSkillId: function() {
		return III_MasterSklId;
	}
}
);




//-----------------------------
// UnitParameter.JJJクラス
//-----------------------------
// 熟練度:JJJ(追加用)
UnitParameter.JJJ = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return JJJ_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// この種類の武器にカスタムパラメータ{wtype:XX}で指定する値（wtype:14）
		return JJJ_WType;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return JJJ_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return JJJ_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return JJJ_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return JJJ_DopingWord;
	},
	
	getParameterName: function() {
		return JJJ_ParamName;
	},
	
	_getMasterSkillId: function() {
		return JJJ_MasterSklId;
	}
}
);




//-----------------------------
// UnitParameter.KKKクラス
//-----------------------------
// 熟練度:KKK(追加用)
UnitParameter.KKK = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return KKK_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// この種類の武器にカスタムパラメータ{wtype:XX}で指定する値（wtype:15）
		return KKK_WType;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return KKK_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return KKK_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return KKK_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return KKK_DopingWord;
	},
	
	getParameterName: function() {
		return KKK_ParamName;
	},
	
	_getMasterSkillId: function() {
		return KKK_MasterSklId;
	}
}
);




//-----------------------------
// UnitParameter.LLLクラス
//-----------------------------
// 熟練度:LLL(追加用)
UnitParameter.LLL = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return LLL_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// この種類の武器にカスタムパラメータ{wtype:XX}で指定する値（wtype:16）
		return LLL_WType;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return LLL_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return LLL_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return LLL_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return LLL_DopingWord;
	},
	
	getParameterName: function() {
		return LLL_ParamName;
	},
	
	_getMasterSkillId: function() {
		return LLL_MasterSklId;
	}
}
);




//-----------------------------
// UnitParameter.MMMクラス
//-----------------------------
// 熟練度:MMM(追加用)
UnitParameter.MMM = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return MMM_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// この種類の武器にカスタムパラメータ{wtype:XX}で指定する値（wtype:17）
		return MMM_WType;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return MMM_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return MMM_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return MMM_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return MMM_DopingWord;
	},
	
	getParameterName: function() {
		return MMM_ParamName;
	},
	
	_getMasterSkillId: function() {
		return MMM_MasterSklId;
	}
}
);




//-----------------------------
// UnitParameter.NNNクラス
//-----------------------------
// 熟練度:NNN(追加用)
UnitParameter.NNN = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return NNN_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// この種類の武器にカスタムパラメータ{wtype:XX}で指定する値（wtype:18）
		return NNN_WType;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return NNN_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return NNN_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return NNN_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return NNN_DopingWord;
	},
	
	getParameterName: function() {
		return NNN_ParamName;
	},
	
	_getMasterSkillId: function() {
		return NNN_MasterSklId;
	}
}
);




//-----------------------------
// UnitParameter.OOOクラス
//-----------------------------
// 熟練度:OOO(追加用)
UnitParameter.OOO = defineObject(BaseJukurendoParameter,
{
	getParameterType: function() {
		return OOO_WType+ParamType.ADDBaseValue;
	},
	
	getWTYPE: function() {				// この種類の武器にカスタムパラメータ{wtype:XX}で指定する値（wtype:19）
		return OOO_WType;
	},
	
	getParamWord: function() {	// セットされる、武器熟練度のカスタムパラメータ名
		return OOO_ParamWord;
	},
	
	getGrowthBonusWord: function() {
		return OOO_GrowthWord;
	},
	
	getParamMaxWord: function() {
		return OOO_ParamMaxWord;
	},
	
	getDopingWord: function() {
		return OOO_DopingWord;
	},
	
	getParameterName: function() {
		return OOO_ParamName;
	},
	
	_getMasterSkillId: function() {
		return OOO_MasterSklId;
	}
}
);




//-----------------------------
// ParamGroupクラス
//-----------------------------
//作成した熟練度をユニットパラメータに追加
var alias1 = ParamGroup._configureUnitParameters;
ParamGroup._configureUnitParameters = function(groupArray) {
		alias1.call(this, groupArray);
		
		var wtype;
		
		this.initWeaponWtypeIndexTbl();
		this.initWeaponParamWordIndexTbl();
		this.setJukurendoStartIndex(groupArray.length);
		
		if( isSWDUse === true ) {
			groupArray.appendObject(UnitParameter.SWD);
			wtype = UnitParameter.SWD.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.SWD.getParamWord());
		}
		
		if( isLNCUse === true ) {
			groupArray.appendObject(UnitParameter.LNC);
			wtype = UnitParameter.LNC.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.LNC.getParamWord());
		}
		
		if( isAXEUse === true ) {
			groupArray.appendObject(UnitParameter.AXE);
			wtype = UnitParameter.AXE.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.AXE.getParamWord());
		}
		
		if( isARWUse === true ) {
			groupArray.appendObject(UnitParameter.ARW);
			wtype = UnitParameter.ARW.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.ARW.getParamWord());
		}
		
		if( isMGCUse === true ) {
			groupArray.appendObject(UnitParameter.MGC);
			wtype = UnitParameter.MGC.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.MGC.getParamWord());
		}
		
		if( isAAAUse === true ) {
			groupArray.appendObject(UnitParameter.AAA);		// 追加用1
			wtype = UnitParameter.AAA.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.AAA.getParamWord());
		}
		
		if( isBBBUse === true ) {
			groupArray.appendObject(UnitParameter.BBB);		// 追加用2
			wtype = UnitParameter.BBB.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.BBB.getParamWord());
		}
		
		if( isCCCUse === true ) {
			groupArray.appendObject(UnitParameter.CCC);		// 追加用3
			wtype = UnitParameter.CCC.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.CCC.getParamWord());
		}
		
		if( isDDDUse === true ) {
			groupArray.appendObject(UnitParameter.DDD);		// 追加用4
			wtype = UnitParameter.DDD.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.DDD.getParamWord());
		}
		
		if( isEEEUse === true ) {
			groupArray.appendObject(UnitParameter.EEE);		// 追加用5
			wtype = UnitParameter.EEE.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.EEE.getParamWord());
		}
		
		if( isFFFUse === true ) {
			groupArray.appendObject(UnitParameter.FFF);		// 追加用6
			wtype = UnitParameter.FFF.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.FFF.getParamWord());
		}
		
		if( isGGGUse === true ) {
			groupArray.appendObject(UnitParameter.GGG);		// 追加用7
			wtype = UnitParameter.GGG.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.GGG.getParamWord());
		}
		
		if( isHHHUse === true ) {
			groupArray.appendObject(UnitParameter.HHH);		// 追加用8
			wtype = UnitParameter.HHH.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.HHH.getParamWord());
		}
		
		if( isIIIUse === true ) {
			groupArray.appendObject(UnitParameter.III);		// 追加用9
			wtype = UnitParameter.III.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.III.getParamWord());
		}
		
		if( isJJJUse === true ) {
			groupArray.appendObject(UnitParameter.JJJ);		// 追加用10
			wtype = UnitParameter.JJJ.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.JJJ.getParamWord());
		}
		
		if( isKKKUse === true ) {
			groupArray.appendObject(UnitParameter.KKK);		// 追加用11
			wtype = UnitParameter.KKK.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.KKK.getParamWord());
		}
		
		if( isLLLUse === true ) {
			groupArray.appendObject(UnitParameter.LLL);		// 追加用12
			wtype = UnitParameter.LLL.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.LLL.getParamWord());
		}
		
		if( isMMMUse === true ) {
			groupArray.appendObject(UnitParameter.MMM);		// 追加用13
			wtype = UnitParameter.MMM.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.MMM.getParamWord());
		}
		
		if( isNNNUse === true ) {
			groupArray.appendObject(UnitParameter.NNN);		// 追加用14
			wtype = UnitParameter.NNN.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.NNN.getParamWord());
		}
		
		if( isOOOUse === true ) {
			groupArray.appendObject(UnitParameter.OOO);		// 追加用15
			wtype = UnitParameter.OOO.getWTYPE();
			this.setWeaponWtypeIndexTbl(wtype, groupArray.length-1);
			this.setWeaponParamWordIndexTbl(wtype, UnitParameter.OOO.getParamWord());
		}
		
		this.setJukurendoEndIndex(groupArray.length);
};


})();
