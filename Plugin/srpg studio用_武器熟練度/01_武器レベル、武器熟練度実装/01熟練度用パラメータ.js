
/*--------------------------------------------------------------------------
  
  武器熟練度用の基本パラメータ
  
■概要
  簡易化のために武器熟練度用の基本クラスを定義してます。
  
■更新履歴
  2021/09/25 新規作成（作者じゃないけど）
  2023/04/22 マスタースキル用関数追加（作者じゃないけど）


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




//-----------------------------------------
// 以下プログラム
//-----------------------------------------

//------------------------------
// BaseJukurendoParameterクラス
//------------------------------
// 武器熟練度用の基本パラメータをここで定義（剣～魔法や杖はこれの派生クラスにした）
BaseJukurendoParameter = defineObject(BaseUnitParameter,
{
	getParameterType: function() {
		return -1;
	},
	
	getWTYPE: function() {
		return -1;
	},
	
	isWand: function() {
		return false;
	},
	
	isParameterDisplayable: function(unitStatusType) {
		return false;
	},
	
	getParamWord: function() {
		return '';
	},
	
	getGrowthBonusWord: function() {
		return '';
	},
	
	getParamMaxWord: function() {
		return '';
	},
	
	getDopingWord: function() {
		return '';
	},
	
	getUnitValue: function(unit) {
		var paramWord = this.getParamWord();
		var dat = unit.custom[paramWord];
		
		if (typeof dat !== 'number') {
			dat = 1;
		}
		
		return dat;
	},
	
	setUnitValue: function(unit, value) {
		var paramWord = this.getParamWord();
		
		unit.custom[paramWord] = value;
	},
	
	getParameterBonus: function(obj) {
		var paramWord = this.getParamWord();
		var dat = obj.custom[paramWord];
		
		if (typeof dat !== 'number') {
			dat = 0;
		}
		
		return dat;
	},
	
	getGrowthBonus: function(obj) {
		var paramWord = this.getGrowthBonusWord();
		var dat = obj.custom[paramWord];
		
		if (typeof dat !== 'number') {
			dat = 0;
		}
		
		return dat;
	},
	
	getDopingParameter: function(obj) {
		var paramWord = this.getDopingWord();
		var dat;
		
		if (typeof obj.custom !== 'object') {
			return 0;
		}
		
		dat = obj.custom[paramWord];
		
		if (typeof dat !== 'number') {
			dat = 0;
		}
		
		return dat;
	},
	
	getAssistValue: function(obj) {
		return 0;
	},
	
	getMaxValue: function(unit) {
		var paramWord = this.getParamMaxWord();
		var dat = unit.getClass().custom[paramWord];
		if (typeof dat !== 'number') {
			dat = WLV_S_MaxValue;
		}
		
		return dat;
	},
	
	getMinValue: function(unit) {
		return 0;
	},
	
	getParameterName: function() {
		return '';
	},
	
	getMasterSkill: function() {
		var skillid = this._getMasterSkillId();
		
		if( skillid === -1 ) {
			return null;
		}
		
		return root.getBaseData().getSkillList().getDataFromId(skillid);
	},
	
	_getMasterSkillId: function() {
		return -1;
	}
}
);


})();