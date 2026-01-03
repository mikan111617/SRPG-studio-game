
/*--------------------------------------------------------------------------
  
  ダメージが2倍になる発動型スキルを実装します。
  
  使用方法:
  スキルでカスタムを選択し、キーワードにOfficial_PowerUpを設定します。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2015/06/08 コメントを追加
  2015/04/18 alias1変数の初期化ミスを修正
  2015/04/08 公開
  
--------------------------------------------------------------------------*/

(function() {

// 発動型スキルは、SkillRandomizer.isCustomSkillInvokedInternalをオーバーライドする。
// SkillRandomizer.isCustomSkillInvokedのオーバーライドでもよいが、
// skillでないかのチェックとskill.getCustomKeyword()と比較する手間が生じる。

var alias1 = SkillRandomizer.isCustomSkillInvokedInternal;
SkillRandomizer.isCustomSkillInvokedInternal = function(active, passive, skill, keyword) {
	if (keyword === 'Official_PowerUp') {
		// 発動率を満たしているかを調べる
		return this._isSkillInvokedInternal(active, passive, skill);
	}
	
	// サポートできるスキルでない場合は、既定のメソッドを呼び出す。
	// これを忘れると、他の開発者のスキルが考慮される機会がなくなる。
	return alias1.call(this, active, passive, skill, keyword);
};

var alias2 = AttackEvaluator.HitCritical.calculateDamage;
AttackEvaluator.HitCritical.calculateDamage = function(virtualActive, virtualPassive, entry) {
	var damage = alias2.call(this, virtualActive, virtualPassive, entry);
	
	// スキルが発動した場合は、威力を2倍にする
	if (SkillControl.checkAndPushCustomSkill(virtualActive.unitSelf, virtualPassive.unitSelf, entry, true, 'Official_PowerUp') !== null) {
		damage *= 2;
	}
	
	return damage;
};

})();
