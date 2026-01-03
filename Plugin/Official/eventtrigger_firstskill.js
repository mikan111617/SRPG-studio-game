
/*--------------------------------------------------------------------------
  
  特定の発動型スキルが、ゲーム中に一度でも発動したかを調べます。
  一度でも発動した場合に、スキルの解説をするイベントを作りたい場合などで使用します。
  
  使用方法:
  イベント条件の「スクリプト」に
  
  isInvocationSkillRecorded(0)
  
  のように記述します。
  引数はスキルのIDになります。
  スキルは発動型でなければなりません。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2017/06/10 公開
  
--------------------------------------------------------------------------*/

function isInvocationSkillRecorded(id)
{
	var global = root.getMetaSession().global;
		
	if (typeof global.recordedSkillIdArray === 'undefined') {
		return false;
	}
	
	return global.recordedSkillIdArray.indexOf(id) !== -1;
}

(function() {

var alias1 = RealBattleTable._pushFlowEntriesActionEnd;
RealBattleTable._pushFlowEntriesActionEnd = function(straightFlow) {
	alias1.call(this, straightFlow);
	straightFlow.pushFlowEntry(InvocationSkillFlowEntry);
};

var InvocationSkillFlowEntry = defineObject(BaseFlowEntry,
{
	enterFlowEntry: function(battleTable) {
		var obj = battleTable.getBattleObject();
		var order = obj.getAttackOrder();
		var global = root.getMetaSession().global;
		
		if (typeof global.recordedSkillIdArray === 'undefined') {
			// スキルidを保存する配列の初期化
			global.recordedSkillIdArray = [];
		}
		
		this._checkSkillArray(order.getActiveSkillArray());
		this._checkSkillArray(order.getPassiveSkillArray());
		
		return EnterResult.NOTENTER;
	},
	
	_checkSkillArray: function(arr) {
		var i, skill;
		var count = arr.length;
		var global = root.getMetaSession().global;
		
		for (i = 0; i < count; i++) {
			skill = arr[i];
			// 既にスキルIDが登録されているか調べる
			if (global.recordedSkillIdArray.indexOf(skill.getId()) === -1) {
				// 登録されていないので登録
				global.recordedSkillIdArray.push(skill.getId());
			}
		}
	}
}
);

})();
