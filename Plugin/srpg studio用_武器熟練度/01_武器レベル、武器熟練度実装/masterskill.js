
/*--------------------------------------------------------------------------
  
  masterskill

■概要
  ユニットが装備している武器と対応する武器熟練度がSランクになった場合
  マスタースキルが獲得出来るようになります。
  
■使用方法
  custom-unit-jyukurendo内の各武器熟練度用の設定の中にあるXXX_MasterSklIdの後にある数値に習得するスキルのIDを入れて下さい。
  (剣熟練度のマスタースキルをID:1のスキルにしたい場合「var SWD_MasterSklId = 1;」にして下さい）
  また武器熟練度Lvアップ表示.jsの中に追加した設定を弄る事で獲得時にメッセージを表示する事が出来るようになります。
  
■更新履歴
  2023/04/22 新規作成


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
var MasterSkillTypeText = 'マスター';	// スキルタイプ：マスタースキルのテキスト（「ユニットスキル」のような呼称）




//-----------------------------------------
// 以下プログラム
//-----------------------------------------
ObjectType.MASTERSKILL = 334;			// マスタースキルのタイプ

//-----------------------------
// SkillControlクラス
//-----------------------------
var alias01 = SkillControl._pushObjectSkill;
SkillControl._pushObjectSkill= function(unit, weapon, arr, skilltype, keyword, objectFlag) {
		alias01.call(this, unit, weapon, arr, skilltype, keyword, objectFlag);
		
		var jukurendo;
		
		if (objectFlag & ObjectFlag.WEAPON) {
			if (weapon !== null) {
				jukurendo = AbilityCalculator.getJyukurendo(unit, weapon);
				
				if( jukurendo === WLV_S_MaxValue ) {
					// マスタースキルを追加する
					this._pushMasterSkillValue(unit, weapon, ObjectType.MASTERSKILL, arr, skilltype, keyword);
				}
			}
		}
}


SkillControl._pushMasterSkillValue= function(unit, weapon, objecttype, arr, skilltype, keyword) {
		var i, skill, skillEntry, isBuild;
		var weaponType = weapon.custom.wtype;
		
		skill = AbilityCalculator.getMasterSkill(weaponType, unit);
		
		if (skill === null) {
			return;
		}
		
		isBuild = false;
		if (skilltype === -1) {
			isBuild = true;
		}
		else if (skill.getSkillType() === skilltype) {
			if (skilltype === SkillType.CUSTOM) {
				if (skill.getCustomKeyword() === keyword) {
					isBuild = true;
				}
			}
			else {
				isBuild = true;
			}
		}
		
		if (isBuild) {
			skillEntry = StructureBuilder.buildMixSkillEntry();
			skillEntry.objecttype = objecttype;
			skillEntry.skill = skill;
			arr.push(skillEntry);
		}
}




//-----------------------------
// AbilityCalculatorクラス
//-----------------------------
AbilityCalculator.getMasterSkill = function(weaponType, unit) {
		var index = ParamGroup.getWeaponWtypeIndexTbl(weaponType);
		var skill = null;
		
		if( typeof index === 'number' && index !== -1 ) {
			skill = ParamGroup._objectArray[index].getMasterSkill();
		}
		
		return skill;
};




//-----------------------------
// SkillInfoWindowクラス
//-----------------------------
var alias10 = SkillInfoWindow._getSkillTypeText;
SkillInfoWindow._getSkillTypeText= function() {
		var objecttype = this._objecttype;
		
		if (this._objecttype === ObjectType.MASTERSKILL) {
			
			return MasterSkillTypeText;
		}
		
		return alias10.call(this);
}


})();
